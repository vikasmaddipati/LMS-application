import { Injectable, Logger } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import { filter } from 'rxjs/operators';

@Injectable()
export class EventBusService {
  private readonly logger = new Logger(EventBusService.name);
  private readonly subject$ = new Subject<any>();

  publish<T>(event: T): void {
    const eventName = (event as any)?.constructor?.name || 'DomainEvent';
    this.logger.log(`[DomainEvent Published] ${eventName}`);
    this.subject$.next(event);
  }

  ofType<T>(eventType: new (...args: any[]) => T): Observable<T> {
    return this.subject$.pipe(
      filter((event): event is T => event instanceof eventType),
    );
  }
}
