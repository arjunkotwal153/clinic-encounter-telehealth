import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import '@lottiefiles/dotlottie-wc';
import { RoleService, UserRole } from '../../core/services/role.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div class="login-page">
      <div class="login-shell">
        <!-- Left Panel: White Login / MFA Card -->
        <section class="form-side">
          <div class="form-topbar">
            <div class="brand">
              <div class="brand-mark">CE</div>
              <span>ClinicEncounter</span>
            </div>
            <div class="register-link">
              <span>New clinic?</span>
              <span class="register-pill">Request Access</span>
            </div>
          </div>

          <div class="form-center">
            @if (step() === 'credentials') {
              <div class="heading">
                <h1>Login to your account</h1>
                <p>Secure login with Multi-Factor Authentication (MFA)</p>
                <div class="security-pill">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                  <span>MFA &amp; HIPAA Secured · 2FA Required</span>
                </div>
              </div>

              <!-- Quick Demo SSO Buttons -->
              <div class="sso-row">
                <button type="button" class="sso-btn" (click)="quickDemoRole('Admin')" title="Demo Admin">
                  Admin SSO
                </button>
                <button type="button" class="sso-btn" (click)="quickDemoRole('Doctor')" title="Demo Doctor">
                  Doctor SSO
                </button>
                <button type="button" class="sso-btn" (click)="quickDemoRole('Patient')" title="Demo Patient">
                  Patient SSO
                </button>
              </div>

              <div class="divider"><span>Or continue with work email</span></div>

              @if (errorMsg()) {
                <div class="alert-error">{{ errorMsg() }}</div>
              }

              <form [formGroup]="loginForm" (ngSubmit)="submitCredentials()" class="auth-form">
                <div class="field">
                  <label for="email">Work Email</label>
                  <input
                    id="email"
                    type="email"
                    formControlName="email"
                    placeholder="dr.sharma@clinicencounter.local"
                    autocomplete="username" />
                </div>

                <div class="field">
                  <label for="password">Password</label>
                  <div class="password-wrap">
                    <input
                      id="password"
                      [type]="showPassword() ? 'text' : 'password'"
                      formControlName="password"
                      placeholder="••••••••"
                      autocomplete="current-password" />
                    <button
                      type="button"
                      class="eye-btn"
                      (click)="showPassword.set(!showPassword())"
                      [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'">
                      {{ showPassword() ? 'Hide' : 'Show' }}
                    </button>
                  </div>
                  <small class="hint">
                    A 6-digit MFA code will be required after password verification.
                  </small>
                </div>

                <div class="field">
                  <label for="role">Role (Demo RBAC)</label>
                  <select id="role" formControlName="role">
                    @for (role of roles; track role) {
                      <option [value]="role">{{ role }}</option>
                    }
                  </select>
                </div>

                <div class="form-row">
                  <label class="checkbox-label">
                    <input type="checkbox" formControlName="remember" />
                    <span>Remember for 30 days</span>
                  </label>
                  <button
                    type="button"
                    class="link-btn"
                    (click)="errorMsg.set('Contact your clinic IT admin to reset credentials.')">
                    Forgot password?
                  </button>
                </div>

                <button type="submit" class="btn-primary-accent" [disabled]="loginForm.invalid">
                  Login with Secure MFA
                </button>
              </form>
            } @else {
              <!-- Step 2: 6-Digit MFA Verification -->
              <div class="heading">
                <h1>Verify your identity</h1>
                <p>
                  Enter the 6-digit verification code sent to
                  <strong>{{ loginForm.value.email }}</strong>
                </p>
                <div class="security-pill">
                  <span>Step 2 of 2 · Role: {{ selectedRole() }}</span>
                </div>
              </div>

              @if (errorMsg()) {
                <div class="alert-error">{{ errorMsg() }}</div>
              }

              <form [formGroup]="mfaForm" (ngSubmit)="verifyMfa()" class="auth-form">
                <div class="field">
                  <label for="otp">6-Digit Authenticator Code</label>
                  <input
                    id="otp"
                    type="text"
                    inputmode="numeric"
                    maxlength="6"
                    formControlName="code"
                    placeholder="123456"
                    class="otp-input" />
                  <small class="hint">
                    Demo code: <strong>123456</strong> (simulated TOTP check)
                  </small>
                </div>

                <button type="submit" class="btn-primary-accent" [disabled]="mfaForm.invalid">
                  Verify &amp; Enter Workspace
                </button>

                <div class="mfa-footer">
                  <button type="button" class="link-btn" (click)="step.set('credentials'); errorMsg.set('')">
                    ← Back to login
                  </button>
                  <button
                    type="button"
                    class="link-btn"
                    [disabled]="resendSeconds() > 0"
                    (click)="resendCode()">
                    {{ resendSeconds() > 0 ? 'Resend in ' + resendSeconds() + 's' : 'Resend code' }}
                  </button>
                </div>
              </form>
            }
          </div>

          <div class="form-bottom">
            <span>© 2026 ClinicEncounter · HIPAA Aware · TLS 1.3 · Synthetic Demo</span>
          </div>
        </section>

        <!-- Right Panel: Lottie Medical Animation -->
        <aside class="hero-side" aria-hidden="true">
          <dotlottie-wc
            src="/medical-login.lottie"
            autoplay
            loop
            class="lottie-hero">
          </dotlottie-wc>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .login-page {
      min-height: 100vh;
      background: #f0f9ff;
      display: grid;
      place-items: center;
      padding: 24px;
      font-family: inherit;
    }

    .login-shell {
      width: 100%;
      max-width: 1080px;
      min-height: 640px;
      background: linear-gradient(145deg, #0ea5e9 0%, #0d9488 100%);
      border-radius: 20px;
      display: grid;
      grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(14, 165, 233, 0.18);
      padding: 10px;
      gap: 0;
    }

    /* Left White Form Card */
    .form-side {
      background: #ffffff;
      border-radius: 14px;
      padding: 24px 36px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .form-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 9px;
      font-size: 15px;
      font-weight: 700;
      color: #0f172a;
    }

    .brand-mark {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: linear-gradient(135deg, #0ea5e9, #0d9488);
      color: #ffffff;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 800;
    }

    .register-link {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12.5px;
      color: #64748b;
    }

    .register-pill {
      color: #0284c7;
      background: #f0f9ff;
      border: 1px solid #bae6fd;
      padding: 4px 10px;
      border-radius: 7px;
      font-weight: 600;
      font-size: 12px;
    }

    .form-center {
      width: 100%;
      max-width: 380px;
      margin: 20px auto;
    }

    .heading {
      text-align: center;
      margin-bottom: 18px;
    }

    .heading h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #0f172a;
    }

    .heading p {
      margin: 6px 0 12px;
      font-size: 13px;
      color: #64748b;
    }

    .security-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: 999px;
      background: #f0fdfa;
      border: 1px solid #ccfbf1;
      color: #0f766e;
      font-size: 11.5px;
      font-weight: 600;
    }

    .sso-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 14px;
    }

    .sso-btn {
      padding: 8px 6px;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      background: #ffffff;
      color: #334155;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .sso-btn:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
    }

    .divider {
      display: flex;
      align-items: center;
      text-align: center;
      margin: 14px 0;
      font-size: 11.5px;
      color: #94a3b8;
    }

    .divider::before,
    .divider::after {
      content: '';
      flex: 1;
      border-bottom: 1px solid #f1f5f9;
    }

    .divider span {
      padding: 0 10px;
    }

    .alert-error {
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 12.5px;
      margin-bottom: 12px;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 13px;
    }

    .field label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: #334155;
      margin-bottom: 4px;
    }

    .field input,
    .field select {
      width: 100%;
      padding: 9px 11px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 13px;
      color: #0f172a;
      background: #ffffff;
      outline: none;
      box-sizing: border-box;
    }

    .field input:focus,
    .field select:focus {
      border-color: #0ea5e9;
      box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.14);
    }

    .password-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .password-wrap input {
      padding-right: 54px;
    }

    .eye-btn {
      position: absolute;
      right: 8px;
      border: none;
      background: transparent;
      color: #64748b;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }

    .hint {
      display: block;
      margin-top: 5px;
      font-size: 11px;
      color: #64748b;
    }

    .otp-input {
      text-align: center;
      font-size: 20px !important;
      font-weight: 700;
      letter-spacing: 0.35em;
    }

    .form-row,
    .mfa-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
    }

    .checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #334155;
      cursor: pointer;
    }

    .link-btn {
      border: none;
      background: transparent;
      color: #0284c7;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      padding: 0;
    }

    .link-btn:disabled {
      color: #94a3b8;
      cursor: not-allowed;
    }

    .btn-primary-accent {
      width: 100%;
      padding: 10px 14px;
      border: none;
      border-radius: 8px;
      background: linear-gradient(135deg, #0ea5e9 0%, #0d9488 100%);
      color: #ffffff;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.12s ease, opacity 0.15s ease;
    }

    .btn-primary-accent:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    .btn-primary-accent:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .form-bottom {
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
    }

    /* Right Panel: Soft Teal/Blue Hero for Lottie Line Art */
    .hero-side {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: linear-gradient(145deg, #f0fdfa 0%, #e0f2fe 100%);
      border-radius: 0 14px 14px 0;
      padding: 24px;
    }

    .lottie-hero {
      width: 100%;
      max-width: 440px;
      height: 440px;
      display: block;
    }

    @media (max-width: 900px) {
      .login-shell {
        grid-template-columns: 1fr;
        max-width: 480px;
      }
      .hero-side {
        display: none;
      }
      .form-side {
        padding: 24px;
      }
    }
  `]
})
export class LoginComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly roleService = inject(RoleService);
  private resendTimer: ReturnType<typeof setInterval> | null = null;

  readonly roles: UserRole[] = ['Admin', 'Doctor', 'Billing', 'Patient'];
  readonly step = signal<'credentials' | 'mfa'>('credentials');
  readonly showPassword = signal(false);
  readonly errorMsg = signal('');
  readonly selectedRole = signal<UserRole>('Doctor');
  readonly resendSeconds = signal(0);

  loginForm = this.fb.group({
    email: ['dr.sharma@clinicencounter.local', [Validators.required, Validators.email]],
    password: ['Demo@1234', [Validators.required, Validators.minLength(6)]],
    role: ['Doctor' as UserRole, Validators.required],
    remember: [true]
  });

  mfaForm = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
  });

  ngOnDestroy(): void {
    if (this.resendTimer) clearInterval(this.resendTimer);
  }

  quickDemoRole(role: UserRole): void {
    const emailMap: Record<UserRole, string> = {
      Admin: 'admin@clinicencounter.local',
      Doctor: 'dr.sharma@clinicencounter.local',
      Billing: 'billing@clinicencounter.local',
      Patient: 'aarav.gill@patient.local'
    };
    this.loginForm.patchValue({ email: emailMap[role], role });
    this.submitCredentials();
  }

  submitCredentials(): void {
    if (this.loginForm.invalid) return;
    this.errorMsg.set('');
    this.selectedRole.set((this.loginForm.value.role as UserRole) || 'Doctor');
    this.step.set('mfa');
    this.startResendCooldown();
  }

  verifyMfa(): void {
    const code = this.mfaForm.value.code?.trim();
    if (code !== '123456') {
      this.errorMsg.set('Invalid MFA code. Use demo code 123456.');
      return;
    }

    this.errorMsg.set('');
    this.roleService.setRole(this.selectedRole());
    this.router.navigate(['/dashboard']);
  }

  resendCode(): void {
    if (this.resendSeconds() > 0) return;
    this.errorMsg.set('');
    this.startResendCooldown();
  }

  private startResendCooldown(): void {
    this.resendSeconds.set(30);
    if (this.resendTimer) clearInterval(this.resendTimer);
    this.resendTimer = setInterval(() => {
      const next = this.resendSeconds() - 1;
      if (next <= 0) {
        this.resendSeconds.set(0);
        if (this.resendTimer) clearInterval(this.resendTimer);
      } else {
        this.resendSeconds.set(next);
      }
    }, 1000);
  }
}