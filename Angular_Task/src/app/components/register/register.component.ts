import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DepartmentService } from '../../services/department.service';
import { Department } from '../../models/department.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="auth-card animate-rise">
        <h2>Create account</h2>
        <p class="subtitle">Register as a new student</p>

        <div class="alert error" *ngIf="formError">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          {{ formError }}
        </div>
        <div class="alert success" *ngIf="success">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          {{ success }}
        </div>

        <div class="dept-warn" *ngIf="deptError">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>Departments couldn't be loaded — the backend may require authentication.</span>
          <button type="button" class="retry-btn" (click)="loadDepartments()">Retry</button>
        </div>

        <form (ngSubmit)="onRegister()">
          <div class="row2">
            <div class="field">
              <label>First Name</label>
              <input class="form-control" type="text" [(ngModel)]="form.fullName" name="fullName" placeholder="Ahmed Hassan" required>
            </div>
            <div class="field">
              <label>Age</label>
              <input class="form-control" type="number" [(ngModel)]="form.age" name="age" placeholder="20" required>
            </div>
          </div>
          <div class="field">
            <label>Email</label>
            <input class="form-control" type="email" [(ngModel)]="form.email" name="email" placeholder="ahmed@example.com" required>
          </div>
          <div class="field">
            <label>Password</label>
            <input class="form-control" type="password" [(ngModel)]="form.password" name="password" placeholder="Min 8 chars, uppercase, number" required>
          </div>
          <div class="row2">
            <div class="field">
              <label>Department</label>
              <select class="form-control" [(ngModel)]="form.departmentId" name="dept" [class.loading-select]="deptLoading">
                <option [ngValue]="0" disabled>{{ deptLoading ? 'Loading...' : 'Select department' }}</option>
                <option *ngFor="let d of departments" [ngValue]="d.id">{{ d.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Address</label>
              <input class="form-control" type="text" [(ngModel)]="form.address" name="address" placeholder="Cairo, Egypt" required>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" [disabled]="loading">
            {{ loading ? 'Creating account...' : 'Create account' }}
          </button>
        </form>
        <p class="footer-text">Already have an account? <a routerLink="/login">Sign in</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 70px); padding: 36px 24px; background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%); }
    .auth-card { width: min(480px, 100%); padding: 34px 30px; background: white; border: 1px solid #e5e7eb; border-radius: 1.25rem; box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08); }
    h2 { font-size: 1.9rem; font-weight: 700; color: var(--text); margin: 0 0 0.35rem; }
    .subtitle { color: var(--muted); font-size: 0.98rem; margin: 0 0 1.75rem; }
    .alert { display: flex; align-items: center; gap: 0.75rem; padding: 1rem 1rem; border-radius: 1rem; font-size: 0.95rem; margin-bottom: 1rem; }
    .alert.error { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
    .alert.success { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
    .dept-warn { display: flex; align-items: center; gap: 0.75rem; padding: 1rem 1rem; border-radius: 1rem; background: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 0.95rem; margin-bottom: 1rem; }
    .retry-btn { margin-left: auto; padding: 0.65rem 1rem; border-radius: 0.9rem; border: 1px solid #f59e0b; background: white; color: #92400e; font-size: 0.9rem; font-weight: 700; cursor: pointer; }
    form { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 20px; }
    .field label { display: block; font-size: 0.95rem; font-weight: 600; color: var(--text); margin-bottom: 0.45rem; }
    .field input, .field select { width: 100%; padding: 0.95rem 1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: #f8fafc; font-size: 0.95rem; color: var(--text); transition: border-color var(--transition), box-shadow var(--transition); }
    .field input:focus, .field select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12); }
    .field input::placeholder { color: #94a3b8; }
    .loading-select { color: #94a3b8; }
    .row2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .btn-primary { width: 100%; padding: 0.95rem 1rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-size: 0.95rem; font-weight: 700; cursor: pointer; transition: background var(--transition); }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .footer-text { text-align: center; margin: 0; font-size: 0.95rem; color: var(--muted); }
    .footer-text a { color: var(--accent); text-decoration: none; font-weight: 700; }
    @media (max-width: 550px) { .auth-card { padding: 28px 20px; } .row2 { grid-template-columns: 1fr; } }
  `]
})
export class RegisterComponent implements OnInit {
  form: any = { fullName: '', email: '', password: '', departmentId: 0, address: '', age: 20 };
  departments: Department[] = [];
  formError = ''; success = ''; loading = false;
  deptError = false; deptLoading = true;

  constructor(private auth: AuthService, private deptService: DepartmentService, private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadDepartments(); }

  loadDepartments(): void {
    this.deptError = false;
    this.deptLoading = true;
    this.cdr.detectChanges();
    this.deptService.getAll().subscribe({
      next: res => {
        this.departments = res.data;
        this.deptLoading = false;
        this.deptError = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.deptLoading = false;
        this.deptError = true;
        this.cdr.detectChanges();
      }
    });
  }

  onRegister(): void {
    this.formError = ''; this.success = ''; this.loading = true;
    this.cdr.detectChanges();
    this.auth.register(this.form).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Account created! Redirecting to login...';
        this.cdr.detectChanges();
        setTimeout(() => { this.router.navigate(['/login']); }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.formError = err.error?.errors
          ? (Array.isArray(err.error.errors) ? err.error.errors.join(', ') : JSON.stringify(err.error.errors))
          : err.error?.message || 'Registration failed. Please check your details.';
        this.cdr.detectChanges();
      }
    });
  }
}
