import { AsyncPipe, DecimalPipe, NgIf } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoadTestConfig, LoadTesterService } from './load-tester.service';

interface LoadFormValue {
  url: string;
  requestsPerMinute: number;
  maxConcurrentRequests: number;
  headersJson: string;
  bodyJson: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe, NgIf, ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly fb = inject(FormBuilder);
  private readonly tester = inject(LoadTesterService);

  readonly stats$ = this.tester.stats$;
  readonly formError = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({
    url: ['/api/buy', [Validators.required]],
    requestsPerMinute: [60, [Validators.required, Validators.min(1)]],
    maxConcurrentRequests: [20, [Validators.required, Validators.min(1)]],
    headersJson: ['{\n  "Content-Type": "application/json"\n}', [Validators.required]],
    bodyJson: ['{\n  "productId": 1001,\n  "quantity": 1,\n  "price": 19.99\n}', [Validators.required]]
  });

  start(): void {
    this.formError.set(null);

    if (this.form.invalid) {
      this.formError.set('Please complete all required fields with valid values.');
      return;
    }

    const raw = this.form.getRawValue();
    const config = this.parseConfig(raw);

    if (!config) {
      return;
    }

    this.tester.start(config);
  }

  stop(): void {
    this.tester.stop();
  }

  reset(): void {
    this.tester.reset();
  }

  getEstimatedRps(): number {
    const value = Number(this.form.controls.requestsPerMinute.value || 0);
    return Math.ceil(value / 60);
  }

  private parseConfig(raw: LoadFormValue): LoadTestConfig | null {
    try {
      return {
        url: raw.url,
        requestsPerMinute: raw.requestsPerMinute,
        maxConcurrentRequests: raw.maxConcurrentRequests,
        headers: JSON.parse(raw.headersJson) as Record<string, string>,
        body: JSON.parse(raw.bodyJson) as unknown
      };
    } catch {
      this.formError.set('Headers and body must be valid JSON.');
      return null;
    }
  }
}
