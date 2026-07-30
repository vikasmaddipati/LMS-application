export class LiveClassCreatedEvent {
  constructor(
    public readonly liveClassId: string,
    public readonly organizationId: string,
    public readonly teacherId: string,
    public readonly courseId: string,
    public readonly batchId: string | null,
    public readonly title: string,
    public readonly scheduledAt: Date,
  ) {}
}

export class LiveClassScheduledEvent {
  constructor(
    public readonly liveClassId: string,
    public readonly organizationId: string,
    public readonly courseId: string,
    public readonly scheduledAt: Date,
  ) {}
}

export class LiveClassStartedEvent {
  constructor(
    public readonly liveClassId: string,
    public readonly organizationId: string,
    public readonly courseId: string,
    public readonly batchId: string | null,
    public readonly title: string,
    public readonly teacherId: string,
    public readonly teacherName: string,
    public readonly roomName: string,
    public readonly startedAt: Date,
  ) {}
}

export class LiveClassEndedEvent {
  constructor(
    public readonly liveClassId: string,
    public readonly organizationId: string,
    public readonly courseId: string,
    public readonly roomName: string,
    public readonly endedAt: Date,
  ) {}
}

export class StudentEnrolledEvent {
  constructor(
    public readonly studentId: string,
    public readonly courseId: string,
    public readonly batchId: string | null,
    public readonly organizationId: string,
    public readonly instructorId?: string | null,
    public readonly studentName?: string | null,
    public readonly courseTitle?: string | null,
  ) {}
}

export class StudentUnenrolledEvent {
  constructor(
    public readonly studentId: string,
    public readonly courseId: string,
    public readonly batchId: string | null,
    public readonly organizationId: string,
  ) {}
}

export class StudentJoinedLiveClassEvent {
  constructor(
    public readonly studentId: string,
    public readonly liveClassId: string,
    public readonly organizationId: string,
    public readonly joinedAt: Date,
    public readonly device?: string,
    public readonly network?: string,
  ) {}
}

export class StudentLeftLiveClassEvent {
  constructor(
    public readonly studentId: string,
    public readonly liveClassId: string,
    public readonly organizationId: string,
    public readonly leftAt: Date,
    public readonly durationSeconds: number,
  ) {}
}

export class NotificationCreatedEvent {
  constructor(
    public readonly notificationId: string,
    public readonly organizationId: string,
    public readonly userId: string,
    public readonly title: string,
    public readonly type: string,
  ) {}
}

export class AttendanceRecordedEvent {
  constructor(
    public readonly attendanceId: string,
    public readonly studentId: string,
    public readonly liveClassId: string,
    public readonly durationSeconds: number,
  ) {}
}
