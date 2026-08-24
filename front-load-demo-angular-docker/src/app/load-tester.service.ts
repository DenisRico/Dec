import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, EMPTY, Subject, Subscription, catchError, finalize, from, interval, mergeMap, of, takeUntil, tap } from 'rxjs';

export interface LoadTestConfig {
  url: string;
  requestsPerMinute: number;
  maxConcurrentRequests: number;
  body: unknown;
  headers: Record<string, string>;
}

export interface LoadTestStats {
  running: boolean;
  startedAt: number | null;
  sent: number;
  succeeded: number;
  failed: number;
  active: number;
  lastStatus: number | null;
  lastError: string | null;
  averageMs: number;
}

const initialStats: LoadTestStats = {
  running: false,
  startedAt: null,
  sent: 0,
  succeeded: 0,
  failed: 0,
  active: 0,
  lastStatus: null,
  lastError: null,
  averageMs: 0
};

@Injectable({ providedIn: 'root' })
export class LoadTesterService {
  private readonly http = inject(HttpClient);
  private readonly stop$ = new Subject<void>();
  private readonly statsSubject = new BehaviorSubject<LoadTestStats>(initialStats);
  private runner?: Subscription;
  private totalResponseTime = 0;
  private completedResponses = 0;

  readonly stats$ = this.statsSubject.asObservable();

  start(config: LoadTestConfig): void {
    this.stop();
    this.totalResponseTime = 0;
    this.completedResponses = 0;
    this.patchStats({ ...initialStats, running: true, startedAt: Date.now() });

    const requestsPerSecond = Math.max(1, Math.ceil(config.requestsPerMinute / 60));
    const tickMs = 1000;

    this.runner = interval(tickMs).pipe(
      takeUntil(this.stop$),
      mergeMap(() => {
        return from(Array.from({ length: requestsPerSecond })).pipe(
          mergeMap(() => this.sendPost(config), config.maxConcurrentRequests)
        );
      }, config.maxConcurrentRequests)
    ).subscribe();
  }

  stop(): void {
    this.stop$.next();
    this.runner?.unsubscribe();
    this.runner = undefined;

    if (this.statsSubject.value.running) {
      this.patchStats({ running: false, active: 0 });
    }
  }

  reset(): void {
    this.stop();
    this.totalResponseTime = 0;
    this.completedResponses = 0;
    this.statsSubject.next(initialStats);
  }

  private sendPost(config: LoadTestConfig) {
    const started = performance.now();
    const headers = new HttpHeaders(config.headers);

    this.patchStats({
      sent: this.statsSubject.value.sent + 1,
      active: this.statsSubject.value.active + 1
    });

    return this.http.post(config.url, config.body, {
      headers,
      observe: 'response'
    }).pipe(
      tap((response) => {
        this.registerResult(performance.now() - started);
        this.patchStats({
          succeeded: this.statsSubject.value.succeeded + 1,
          lastStatus: response.status,
          lastError: null
        });
      }),
      catchError((error: HttpErrorResponse) => {
        this.registerResult(performance.now() - started);
        this.patchStats({
          failed: this.statsSubject.value.failed + 1,
          lastStatus: error.status || null,
          lastError: error.message
        });
        return of(null);
      }),
      finalize(() => {
        this.patchStats({
          active: Math.max(0, this.statsSubject.value.active - 1)
        });
      }),
      catchError(() => EMPTY)
    );
  }

  private registerResult(durationMs: number): void {
    this.completedResponses += 1;
    this.totalResponseTime += durationMs;
    this.patchStats({
      averageMs: Math.round(this.totalResponseTime / this.completedResponses)
    });
  }

  private patchStats(partial: Partial<LoadTestStats>): void {
    this.statsSubject.next({
      ...this.statsSubject.value,
      ...partial
    });
  }
}
