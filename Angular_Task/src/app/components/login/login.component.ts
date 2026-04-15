import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-page">
      <div class="login-box animate-rise">

        <h2>Welcome Back </h2>
        <p class="subtitle">Login to your account</p>

        <div class="alert error" *ngIf="error">
          {{ error }}
        </div>

        <form (ngSubmit)="onLogin()">

          <div class="input-group">
            <input 
              class="form-control"
              type="email"
              [(ngModel)]="email"
              name="email"
              required
            >
            <label>Email</label>
          </div>

          <div class="input-group">
            <input 
              class="form-control"
              [type]="showPw ? 'text' : 'password'"
              [(ngModel)]="password"
              name="password"
              required
            >
            <label>Password</label>

            <span class="toggle" (click)="showPw=!showPw">
              👁
            </span>
          </div>

          <button type="submit" class="btn btn-primary" [disabled]="loading">
            {{ loading ? 'Loading...' : 'Login' }}
          </button>

        </form>

        <p class="signup">
          Don't have an account?
          <a routerLink="/register">Sign up</a>
        </p>

      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: calc(100vh - 70px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 24px;
      background: linear-gradient(180deg, #eef2ff 0%, #f8fafc 100%);
    }

    .login-box {
      width: min(420px, 100%);
      background: white;
      padding: 36px 32px;
      border-radius: 1.25rem;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12);
      text-align: left;
    }

    h2 {
      margin-bottom: 0.35rem;
      font-size: 1.9rem;
      color: var(--text);
    }

    .subtitle {
      color: var(--muted);
      font-size: 0.98rem;
      margin-bottom: 1.75rem;
    }

    .alert {
      margin-bottom: 1.25rem;
      border-radius: 0.9rem;
    }

    .input-group {
      position: relative;
      margin-bottom: 1rem;
    }

    .input-group input {
      width: 100%;
      border-radius: 0.9rem;
      border: 1px solid #d1d5db;
      background: #f8fafc;
      padding: 0.95rem 1rem;
      transition: border-color var(--transition), box-shadow var(--transition);
    }

    .input-group input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
    }

    .input-group label {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      background: white;
      padding: 0 0.35rem;
      color: var(--muted);
      font-size: 0.9rem;
      transition: 0.25s ease;
      pointer-events: none;
    }

    .input-group input:focus + label,
    .input-group input:not(:placeholder-shown) + label {
      top: -0.55rem;
      left: 0.95rem;
      font-size: 0.78rem;
      color: var(--text);
    }

    .toggle {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
      color: var(--muted);
    }

    button {
      width: 100%;
      padding: 0.95rem 1rem;
      border-radius: 0.95rem;
      border: none;
      background: var(--accent);
      color: white;
      font-size: 0.98rem;
      font-weight: 700;
      cursor: pointer;
      transition: background var(--transition), transform var(--transition);
    }

    button:hover { background: var(--accent-hover); }

    button:disabled { opacity: 0.65; cursor: not-allowed; }

    .signup {
      margin-top: 1.15rem;
      font-size: 0.95rem;
      text-align: center;
    }

    .signup a {
      color: var(--accent);
      font-weight: 700;
    }

    @media (max-width: 520px) {
      .login-box { padding: 28px 22px; }
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;
  showPw = false;

  constructor(private auth: AuthService, private router: Router) {
    if (auth.isAuthenticated()) {
      router.navigate([auth.isAdmin() ? '/dashboard' : '/student-home']);
    }
  }

  onLogin(): void {
    this.error = '';
    this.loading = true;

    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate([
          res.role === 'Admin' ? '/dashboard' : '/student-home'
        ]);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Invalid email or password';
      }
    });
  }
}