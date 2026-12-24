import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/auth.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page-wrapper">
      <div class="auth-top-nav">
        <a routerLink="/" class="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>Back to Home</span>
        </a>
      </div>
      <div class="auth-card-clean saas-card">
        <div class="auth-brand-header">
          <a routerLink="/" class="brand-link" title="Quizzy AI Home">
            <div class="brand-logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
            </div>
          </a>
          <h2>Create Your Quizzy AI Account</h2>
          <p class="sub-text">Choose how you will use Quizzy AI. You can update your profile later.</p>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-error">
            <span>⚠️ {{ errorMessage() }}</span>
          </div>
        }

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form-layout">
          <!-- Simplified Role Selection -->

          <div class="form-field">
            <label>I am a:</label>
            <div class="role-selector-pills">
              <label
                class="pill-option"
                [class.active]="registerForm.get('role')?.value === UserRole.Instructor"
              >
                <input type="radio" formControlName="role" [value]="UserRole.Instructor" class="hidden-radio" />
                <span class="role-option-copy">
                  <strong>👩‍🏫 Teacher / Tutor</strong>
                  <small>Create, publish, preview, and review quiz results.</small>
                </span>
              </label>
              <label
                class="pill-option"
                [class.active]="registerForm.get('role')?.value === UserRole.Student"
              >
                <input type="radio" formControlName="role" [value]="UserRole.Student" class="hidden-radio" />
                <span class="role-option-copy">
                  <strong>🎓 Student / Learner</strong>
                  <small>Create private AI &amp; exam practice quizzes, retest anytime, and track attempts.</small>
                </span>
              </label>
            </div>
          </div>

          <!-- Step 3: Personal Details -->
          <div class="form-row">
            <div class="form-field">
              <label for="firstName">First Name</label>
              <input id="firstName" type="text" formControlName="firstName" class="input-control" placeholder="John" />
              @if (registerForm.get('firstName')?.touched && registerForm.get('firstName')?.invalid) {
                <span class="field-error">First name is required.</span>
              }
            </div>

            <div class="form-field">
              <label for="lastName">Last Name</label>
              <input id="lastName" type="text" formControlName="lastName" class="input-control" placeholder="Doe" />
              @if (registerForm.get('lastName')?.touched && registerForm.get('lastName')?.invalid) {
                <span class="field-error">Last name is required.</span>
              }
            </div>
          </div>



          <div class="form-field">
            <label for="email">Work / Personal Email</label>
            <input id="email" type="email" formControlName="email" class="input-control" placeholder="john@example.com" />
            @if (registerForm.get('email')?.touched && registerForm.get('email')?.invalid) {
              <span class="field-error">Valid email address is required.</span>
            }
          </div>

          <div class="form-field">
            <label for="password">Password</label>
            <input id="password" type="password" formControlName="password" class="input-control" placeholder="Minimum 8 characters" />
            @if (registerForm.get('password')?.touched && registerForm.get('password')?.invalid) {
              <span class="field-error">Password must be at least 8 characters.</span>
            }
          </div>

          <button type="submit" class="btn btn-primary btn-submit-primary" [disabled]="registerForm.invalid || isLoading()">
            @if (isLoading()) {
              <span>Creating Account...</span>
            } @else {
              <span>Create Account</span>
            }
          </button>
        </form>

        <div class="auth-card-footer">
          <p>Already registered? <a routerLink="/auth/login">Sign in to your account</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page-wrapper {
      min-height: calc(100vh - 64px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: var(--bg-app);
      padding: 2rem 1.5rem;
    }
    .auth-top-nav {
      width: 100%;
      max-width: 520px;
      margin-bottom: 1rem;
      display: flex;
      justify-content: flex-start;
    }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-muted);
      font-size: 0.85rem;
      font-weight: 600;
      text-decoration: none;
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-md);
      background: var(--bg-surface);
      border: 1px solid var(--border-hairline);
      box-shadow: 0 1px 3px rgba(0,0,0,0.04);
      transition: all 0.2s ease;
      svg { stroke: var(--text-muted); transition: transform 0.2s ease; }
      &:hover {
        color: var(--color-primary);
        border-color: var(--color-primary-200);
        transform: translateX(-3px);
        svg { stroke: var(--color-primary); }
      }
    }
    .brand-link {
      display: inline-block;
      text-decoration: none;
      transition: transform 0.2s ease;
      &:hover { transform: scale(1.05); }
    }
    .auth-card-clean {
      background: var(--bg-surface);
      border: 1px solid var(--border-hairline);
      border-radius: var(--radius-lg);
      padding: 2.5rem;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
    }
    .auth-brand-header {
      text-align: center;
      margin-bottom: 1.75rem;
      .brand-logo-icon {
        width: 48px;
        height: 48px;
        border-radius: 0.75rem;
        background: var(--color-primary);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1.0rem auto;
        box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);
      }
      h2 { color: var(--text-primary) !important; font-size: 1.65rem; font-weight: 800; margin-bottom: 0.35rem; letter-spacing: -0.025em; }
      .sub-text { color: var(--text-secondary) !important; font-size: 0.875rem; font-weight: 400; }
    }
    .account-type-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .type-card {
      display: flex;
      align-items: flex-start;
      gap: 0.65rem;
      padding: 0.85rem;
      border-radius: 0.6rem;
      border: 1px solid var(--border-hairline);
      background: var(--bg-surface);
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .type-card.selected {
      border-color: var(--color-primary);
      background: var(--color-primary-50);
    }
    .type-icon { font-size: 1.3rem; }
    .type-meta { display: flex; flex-direction: column; }
    .type-title { font-size: 0.85rem; font-weight: 800; color: var(--text-primary) !important; line-height: 1.2; }
    .type-desc { font-size: 0.725rem; color: var(--text-secondary) !important; margin-top: 0.2rem; line-height: 1.35; font-weight: 400; }

    .role-selector-pills {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .pill-option {
      display: flex;
      align-items: center;
      padding: 0.65rem 0.85rem;
      border-radius: 0.5rem;
      border: 1px solid var(--border-hairline);
      background: var(--bg-surface);
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-secondary) !important;
      cursor: pointer;
      transition: all 0.15s ease;
      &.active {
        background: var(--color-primary-50);
        border-color: var(--color-primary);
        color: var(--color-primary) !important;
        font-weight: 700;
        span { color: var(--color-primary) !important; }
      }
    }
    .hidden-radio { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; }
    .pill-option:focus-within { outline: 3px solid var(--color-primary-300); outline-offset: 2px; }
    .role-option-copy { display: flex; flex-direction: column; gap: 0.25rem; }
    .role-option-copy strong { color: inherit; font-size: 0.9rem; }
    .role-option-copy small { color: var(--text-muted); font-size: 0.75rem; font-weight: 500; line-height: 1.4; }
    .alert-error {
      background: var(--color-danger-bg);
      border: 1px solid var(--color-danger-border);
      color: var(--color-danger) !important;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      margin-bottom: 1.25rem;
      font-size: 0.85rem;
      font-weight: 600;
      span { color: var(--color-danger) !important; }
    }
    .auth-form-layout {
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.85rem;
    }
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      label { color: var(--text-primary) !important; font-size: 0.85rem; font-weight: 700; }
    }
    .field-hint { font-size: 0.75rem; color: var(--text-muted) !important; font-weight: 400; }
    .field-error { font-size: 0.75rem; color: var(--color-danger) !important; font-weight: 600; }
    .btn-submit-primary {
      width: 100% !important;
      margin-top: 0.5rem !important;
      padding: 0.75rem !important;
      font-size: 0.95rem !important;
      font-weight: 700 !important;
    }
    .auth-card-footer {
      text-align: center;
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--border-hairline);
      p { color: var(--text-secondary) !important; font-size: 0.875rem; font-weight: 500; a { color: var(--color-primary) !important; text-decoration: none; font-weight: 700; &:hover { text-decoration: underline; } } }
    }
    
    @media (max-width: 640px) {
      .auth-page-wrapper { padding: 1rem; }
      .auth-card-clean { padding: 1.5rem; border-radius: 1rem; }
      .form-row { grid-template-columns: 1fr; gap: 1.1rem; }
      .type-selector { flex-direction: column; }
    }
  `]
})
export class RegisterComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly UserRole = UserRole;
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  private returnUrl: string = '/dashboard';

  readonly registerForm = this.fb.group({
    role: [UserRole.Student, Validators.required],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    tenantName: ['Individual Workspace'],
    tenantIdentifier: ['default-individual'],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParams;
    if (qp['returnUrl']) {
      this.returnUrl = qp['returnUrl'];
    }
    if (qp['email']) {
      this.registerForm.patchValue({ email: String(qp['email']).trim() });
    }
    if (qp['role'] === 'teacher' || qp['role'] === 'instructor') {
      this.registerForm.patchValue({ role: UserRole.Instructor });
    } else if (qp['role'] === 'student') {
      this.registerForm.patchValue({ role: UserRole.Student });
    }
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const values = this.registerForm.value;
    const firstName = values.firstName!.trim();
    const lastName = values.lastName!.trim();

    const tenantName = `${firstName}'s Workspace`;
    const cleanSlug = firstName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
    const randSuffix = Math.floor(1000 + Math.random() * 9000);
    const tenantIdentifier = `user-${cleanSlug}-${randSuffix}`;

    this.authService.register({
      firstName,
      lastName,
      tenantName,
      tenantIdentifier,
      email: values.email!,
      password: values.password!,
      role: values.role!
    }).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err.error?.message || (typeof err.error === 'string' ? err.error : 'Registration failed. Please check your inputs.');
        this.errorMessage.set(msg);
      }
    });
  }
}
