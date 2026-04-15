import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="nav" *ngIf="auth.isAuthenticated()">
      <div class="nav-inner">
        <div class="nav-left">
          <a [routerLink]="auth.isAdmin() ? '/dashboard' : '/student-home'" class="logo">
            <div class="logo-mark">ITI</div>
            <span class="logo-text">Portal</span>
          </a>
          <div class="nav-links" *ngIf="auth.isAdmin()">
            <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Dashboard</a>
            <a routerLink="/students" routerLinkActive="active">Students</a>
            <a routerLink="/departments" routerLinkActive="active">Departments</a>
            <a routerLink="/courses" routerLinkActive="active">Courses</a>
          </div>
          <div class="nav-links" *ngIf="auth.isStudent()">
            <a routerLink="/student-home" routerLinkActive="active">Home</a>
            <a routerLink="/student-profile" routerLinkActive="active">Profile</a>
          </div>
        </div>
        <div class="nav-right">
          <div class="user-pill">
            <div class="user-meta">
              <span class="user-name">{{ auth.getStoredName() }}</span>
              <span class="user-role">{{ auth.getRole() }}</span>
            </div>
          </div>
          <button class="btn-logout" (click)="logout()" title="Logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .nav { position: sticky; top: 0; z-index: 100; background: rgba(255,255,255,0.96); backdrop-filter: blur(10px); border-bottom: 1px solid #e5e7eb; }
    .nav-inner { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; min-height: 70px; padding: 0 24px; }
    .nav-left { display: flex; align-items: center; gap: 32px; flex-wrap: wrap; }
    .logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
    .logo-mark { padding: 8px 10px; background: var(--accent); color: white; font-weight: 700; font-size: 13px; border-radius: 8px; }
    .logo-text { font-weight: 700; font-size: 16px; color: var(--text); }
    .nav-links { display: flex; gap: 10px; flex-wrap: wrap; }
    .nav-links a { padding: 8px 14px; text-decoration: none; color: var(--muted); font-size: 14px; font-weight: 600; border-radius: 12px; transition: background var(--transition), color var(--transition); }
    .nav-links a:hover { color: var(--text); background: var(--accent-soft); }
    .nav-links a.active { color: var(--text); background: var(--accent-soft); }
    .nav-right { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
    .user-pill { display: flex; align-items: center; text-align: right; padding: 8px 12px; background: #fcfcfd; border-radius: 999px; border: 1px solid #e5e7eb; }
    .user-meta { display: flex; flex-direction: column; gap: 2px; }
    .user-name { font-size: 13px; font-weight: 700; color: var(--text); }
    .user-role { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.4px; }
    .btn-logout { padding: 8px 14px; border-radius: 999px; border: 1px solid #d1d5db; background: white; color: var(--text); font-size: 13px; font-weight: 700; cursor: pointer; transition: background var(--transition), border-color var(--transition); }
    .btn-logout:hover { background: #f8fafc; border-color: #cbd5e1; }
    @media (max-width: 768px) { .nav-inner { padding: 0 16px; } .user-meta { display: none; } .nav-links { gap: 6px; } }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService, private router: Router) {}
  getInitials(): string { return (this.auth.getStoredName() || '').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2); }
  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
