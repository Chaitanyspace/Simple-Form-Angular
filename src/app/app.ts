// src/app/app.component.ts  (or src/app/app.ts if that's your filename)
import { Component, inject } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';     // ✅ add
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  // ✅ add CommonModule and JsonPipe here
  imports: [CommonModule, JsonPipe, FormsModule, HttpClientModule],
  template: `
    <div class="container">
      <h1>Simple Form → ASP.NET API</h1>

      <form (ngSubmit)="onSubmit()" #f="ngForm">
        <label for="name">Your Feedback</label>
        <input
          id="name"
          name="name"
          type="text"
          required
          [(ngModel)]="name"
          placeholder="Type something…"
        />

        <!-- remove optional chaining warning by dropping ?. -->
        <button type="submit" [disabled]="!name.trim() || loading">
          {{ loading ? 'Submitting…' : 'Submit' }}
        </button>
      </form>

      <div class="result" *ngIf="apiResponse">
        <h3>Success</h3>
        <pre>{{ apiResponse | json }}</pre>
      </div>

      <div class="error" *ngIf="apiError">
        <h3>Error</h3>
        <pre>{{ apiError | json }}</pre>
      </div>
    </div>
  `,
  styles: [`
    .container{max-width:540px;margin:40px auto;padding:24px;border-radius:16px;
      box-shadow:0 6px 20px rgba(0,0,0,.08);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
    h1{font-size:22px;margin:0 0 16px}
    label{display:block;margin-bottom:6px;font-weight:600}
    input{width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:10px;margin-bottom:12px;outline:none}
    input:focus{border-color:#999}
    button{padding:10px 16px;border:0;border-radius:999px;cursor:pointer}
    button[disabled]{opacity:.5;cursor:not-allowed}
    .result,.error{margin-top:16px;padding:12px;border-radius:12px;background:#f7f7f8}
    .error{background:#fff4f4}
    pre{margin:8px 0 0;white-space:pre-wrap;word-break:break-word}
  `]
})
export class AppComponent {
  private http = inject(HttpClient);

  name = '';
  loading = false;
  apiResponse: any = null;
  apiError: any = null;

  private apiUrl = 'https://app-invoice-gateway-dev-bndxhnbsghhcbddn.centralindia-01.azurewebsites.net/api/submissions'

  onSubmit() {
    const payload = { name: this.name.trim() };
    if (!payload.name) return;

    this.loading = true;
    this.apiResponse = null;
    this.apiError = null;

    this.http.post(this.apiUrl, payload).subscribe({
      next: (res) => { this.apiResponse = res; this.name = ''; this.loading = false; },
      error: (err) => {
        this.apiError = {
          status: err?.status,
          statusText: err?.statusText,
          message: err?.message,
          body: err?.error ?? null
        };
        this.loading = false;
      }
    });
  }
}
