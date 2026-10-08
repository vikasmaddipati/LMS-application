// Webinar Domain Events — published via EventBusService

export class WebinarCreatedEvent {
  constructor(
    public readonly webinarId: string,
    public readonly tenantId: string,
    public readonly title: string,
    public readonly hostId: string,
    public readonly scheduledDate: Date,
    public readonly startTime: Date,
    public readonly timezone: string,
  ) {}
}

export class WebinarRegistrationEvent {
  constructor(
    public readonly webinarId: string,
    public readonly tenantId: string,
    public readonly userId: string,
    public readonly webinarTitle: string,
    public readonly scheduledDate: Date,
    public readonly startTime: Date,
    public readonly timezone: string,
    public readonly joiningUrl: string | null,
    public readonly referenceId: string,
  ) {}
}

export class WebinarStartedEvent {
  constructor(
    public readonly webinarId: string,
    public readonly tenantId: string,
    public readonly title: string,
    public readonly joiningUrl: string | null,
    public readonly startedAt: Date,
  ) {}
}

export class WebinarEndedEvent {
  constructor(
    public readonly webinarId: string,
    public readonly tenantId: string,
    public readonly title: string,
    public readonly endedAt: Date,
    public readonly recordingUrl: string | null,
  ) {}
}

export class WebinarCancelledEvent {
  constructor(
    public readonly webinarId: string,
    public readonly tenantId: string,
    public readonly title: string,
    public readonly reason: string | null,
  ) {}
}

export class WebinarRescheduledEvent {
  constructor(
    public readonly webinarId: string,
    public readonly tenantId: string,
    public readonly title: string,
    public readonly newDate: Date,
    public readonly newStartTime: Date,
    public readonly timezone: string,
  ) {}
}

export class WebinarRecordingAvailableEvent {
  constructor(
    public readonly webinarId: string,
    public readonly tenantId: string,
    public readonly title: string,
    public readonly recordingUrl: string,
  ) {}
}
