import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LiveClassBroadcastGateway } from './live-class-broadcast.gateway';

export interface ScriptMessage {
  offsetSeconds: number;
  sender: string;
  message: string;
}

@Injectable()
export class WebinarSimulationService {
  private readonly logger = new Logger(WebinarSimulationService.name);

  // Active timers per sessionId to support clean lifecycle cancellations
  private activeSimulationTimers = new Map<string, NodeJS.Timeout[]>();

  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => LiveClassBroadcastGateway))
    private readonly broadcastGateway: LiveClassBroadcastGateway,
  ) {}

  /**
   * Called by a cron job or background worker.
   * Finds simulated webinars that are scheduled to start right now.
   */
  async startScheduledSimulations() {
    this.logger.log('Checking for scheduled simulated webinars...');

    const now = new Date();
    const scheduledSimulations = await this.prisma.liveSession.findMany({
      where: {
        sessionType: 'SIMULATED_WEBINAR',
        status: 'SCHEDULED',
        scheduledAt: { lte: now },
      },
    });

    this.logger.log(
      `Found ${scheduledSimulations.length} simulated webinars ready to launch.`,
    );

    const results = [];
    for (const session of scheduledSimulations) {
      try {
        const res = await this.startSimulation(session.id);
        results.push(res);
      } catch (err: any) {
        this.logger.error(
          `Failed to launch simulated webinar ${session.id}: ${err.message}`,
        );
      }
    }
    return results;
  }

  /**
   * Start an individual simulated webinar session and execute its simulated chat script.
   */
  async startSimulation(sessionId: string) {
    const session = await this.prisma.liveSession.findUnique({
      where: { id: sessionId },
      include: { instructor: true, course: true },
    });

    if (!session) {
      throw new NotFoundException(`Simulated webinar '${sessionId}' not found.`);
    }

    if (session.status === 'LIVE') {
      return { status: 'already_live', sessionId };
    }

    const startedAt = new Date();
    await this.prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: 'LIVE',
        isLive: true,
        startedAt,
      },
    });

    // Broadcast live event via Socket.IO gateway
    const instructorName = session.instructor
      ? `${session.instructor.firstName} ${session.instructor.lastName || ''}`.trim()
      : 'Host';

    if (this.broadcastGateway?.server) {
      this.broadcastGateway.server.emit('simulated-webinar-started', {
        sessionId: session.id,
        roomName: session.roomName,
        title: session.title,
        recordingUrl: session.recordingUrl,
        startedAt,
      });

      this.broadcastGateway.broadcastLiveClassStarted({
        liveClassId: session.id,
        courseId: session.courseId || 'general',
        title: session.title,
        teacher: instructorName,
        roomName: session.roomName,
        enrolledStudentIds: [],
      });
    }

    // Clear any previous timers for this session
    this.clearSessionTimers(sessionId);

    // Parse and schedule simulated chat script
    const script = this.parseScript(session.simulatedScript);
    const timers: NodeJS.Timeout[] = [];

    if (script.length > 0) {
      this.logger.log(
        `Scheduling ${script.length} scripted interactions for simulated webinar '${session.title}' (${sessionId}).`,
      );

      for (const item of script) {
        const delayMs = Math.max(item.offsetSeconds * 1000, 50);
        const timer = setTimeout(() => {
          this.emitScriptedMessage(session.roomName, item);
        }, delayMs);
        timers.push(timer);
      }

      this.activeSimulationTimers.set(sessionId, timers);
    }

    this.logger.log(`Simulated webinar started: ${session.title} (${sessionId})`);
    return {
      status: 'success',
      message: 'Simulated webinar is now live.',
      sessionId: session.id,
      roomName: session.roomName,
      scheduledMessages: script.length,
    };
  }

  /**
   * End an active simulated webinar and cancel pending scheduled script messages.
   */
  async endSimulation(sessionId: string) {
    const session = await this.prisma.liveSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(`Session '${sessionId}' not found.`);
    }

    this.clearSessionTimers(sessionId);

    const endedAt = new Date();
    await this.prisma.liveSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        isLive: false,
        endedAt,
      },
    });

    if (this.broadcastGateway?.server) {
      this.broadcastGateway.server.emit('simulated-webinar-ended', {
        sessionId: session.id,
        roomName: session.roomName,
        endedAt,
      });

      this.broadcastGateway.broadcastLiveClassEnded({
        liveClassId: session.id,
        roomName: session.roomName,
        courseId: session.courseId || 'general',
      });
    }

    this.logger.log(`Simulated webinar ended: ${session.title} (${sessionId})`);
    return { status: 'success', message: 'Simulated webinar ended.' };
  }

  /**
   * Emit a single simulated chat message to the room.
   */
  private emitScriptedMessage(roomName: string, item: ScriptMessage) {
    if (!this.broadcastGateway?.server) return;

    const chatPayload = {
      from: item.sender || 'Participant',
      message: item.message,
      timestamp: Date.now(),
      isSimulated: true,
      roomName,
    };

    // Emit to room and global namespaces
    this.broadcastGateway.server.to(roomName).emit('room-chat-message', chatPayload);
    this.broadcastGateway.server.emit('live-chat-message', chatPayload);

    this.logger.debug(
      `[Simulated Chat] ${roomName} | ${item.sender}: ${item.message}`,
    );
  }

  /**
   * Parse simulated script JSON safely.
   */
  private parseScript(rawScript: any): ScriptMessage[] {
    if (!rawScript) return [];

    let items = rawScript;
    if (typeof rawScript === 'string') {
      try {
        items = JSON.parse(rawScript);
      } catch {
        return [];
      }
    }

    if (!Array.isArray(items)) return [];

    return items
      .filter((i) => i && typeof i.message === 'string')
      .map((i) => ({
        offsetSeconds: Number(i.offsetSeconds ?? i.offset ?? 0),
        sender: String(i.sender ?? i.from ?? 'Attendee'),
        message: String(i.message),
      }))
      .sort((a, b) => a.offsetSeconds - b.offsetSeconds);
  }

  private clearSessionTimers(sessionId: string) {
    const existing = this.activeSimulationTimers.get(sessionId);
    if (existing) {
      for (const t of existing) {
        clearTimeout(t);
      }
      this.activeSimulationTimers.delete(sessionId);
    }
  }

  /**
   * Returns list of currently active simulated webinar session IDs.
   */
  getActiveSimulations(): string[] {
    return Array.from(this.activeSimulationTimers.keys());
  }
}
