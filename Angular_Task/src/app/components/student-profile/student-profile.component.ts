import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';
import { StudentProfile } from '../../models/student.model';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Loading -->
    <div class="loading-screen" *ngIf="!profile && !error">
      <p>Loading...</p>
    </div>

    <!-- Error -->
    <div class="error-screen" *ngIf="error">
      <div class="error-card">
        <h3>Error</h3>
        <p>{{ error }}</p>
        <button class="retry-btn" (click)="loadProfile()">Try Again</button>
      </div>
    </div>

    <!-- Profile Page -->
    <div class="profile-page animate-rise" *ngIf="profile">

      <!-- Profile Header -->
      <div class="profile-header">
        <div class="header-info">
          <p class="header-label">My Profile</p>
          <h1 class="header-name">{{ profile.fullName }}</h1>
          <div class="header-badges">
            <span class="hbadge dept-badge">{{ profile.departmentName }}</span>
            <span class="hbadge student-badge">Student</span>
          </div>
        </div>
      </div>

      <!-- Cards Grid -->
      <div class="cards-grid">

        <!-- Personal Info Card -->
        <div class="card info-card">
          <div class="card-title">Personal Information</div>
          <div class="info-list">
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Full Name</span>
                <span class="info-val">{{ profile.fullName }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Email Address</span>
                <span class="info-val">{{ profile.email }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Age</span>
                <span class="info-val">{{ profile.age }} years old</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Address</span>
                <span class="info-val">{{ profile.address || '—' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Department Card -->
        <div class="card dept-card">
          <div class="card-title">Department</div>
          <div class="dept-body">
            <div class="dept-details">
              <h2 class="dept-name">{{ profile.departmentName }}</h2>
              <p class="dept-desc" *ngIf="profile.departmentDescription">{{ profile.departmentDescription }}</p>
              <div class="dept-chips">
                <span class="chip location-chip" *ngIf="profile.departmentLocation">
                  Location: {{ profile.departmentLocation }}
                </span>
                <span class="chip courses-chip">
                  Courses: {{ profile.courses?.length || 0 }}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .loading-screen, .error-screen { padding: 3rem 1rem; text-align: center; }
    .error-card { border: 1px solid #fb7185; padding: 1.4rem; background: #fef2f2; color: #b91c1c; max-width: 440px; margin: 0 auto; border-radius: 1rem; }
    .retry-btn { margin-top: 1rem; padding: 0.9rem 1.2rem; border: 1px solid #dc2626; background: white; color: #b91c1c; cursor: pointer; font-weight: 700; border-radius: 0.95rem; }

    .profile-page { max-width: 900px; margin: 0 auto; padding-top: 24px; }

    .profile-header { padding: 2rem; background: white; border-radius: 1.25rem; border: 1px solid #e5e7eb; margin-bottom: 24px; box-shadow: 0 16px 40px rgba(15,23,42,0.05); }
    .header-label { font-size: 0.85rem; font-weight: 700; text-transform: uppercase; color: var(--muted); margin: 0 0 0.75rem 0; letter-spacing: 0.16em; }
    .header-name { font-size: clamp(2.2rem, 3vw, 2.9rem); font-weight: 800; color: var(--text); margin: 0 0 1rem 0; }
    .header-badges { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .hbadge { padding: 0.65rem 1rem; border-radius: 999px; font-size: 0.85rem; font-weight: 700; background: #f8fafc; border: 1px solid #e5e7eb; color: var(--text); }

    .cards-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .card { background: white; border-radius: 1.15rem; border: 1px solid #e5e7eb; padding: 1.6rem; box-shadow: 0 16px 40px rgba(15,23,42,0.05); }

    .card-title { font-size: 0.85rem; font-weight: 800; color: var(--text); text-transform: uppercase; letter-spacing: 0.12em; margin-bottom: 1.15rem; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.75rem; }

    .info-list { display: flex; flex-direction: column; gap: 1rem; }
    .info-row { display: flex; align-items: center; padding-bottom: 1rem; border-bottom: 1px dashed #e5e7eb; }
    .info-row:last-child { border-bottom: none; padding-bottom: 0; }
    .info-body { display: flex; flex-direction: column; gap: 0.35rem; }
    .info-lbl { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--muted); }
    .info-val { font-size: 1rem; font-weight: 700; color: var(--text); }

    .dept-name { font-size: 1.3rem; font-weight: 800; color: var(--text); margin: 0 0 0.75rem 0; }
    .dept-desc { font-size: 0.98rem; color: var(--muted); margin: 0 0 1rem 0; line-height: 1.7; }
    .dept-chips { display: flex; flex-direction: column; gap: 0.65rem; }
    .chip { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.65rem 0.95rem; border-radius: 999px; background: #f8fafc; color: var(--muted); font-size: 0.9rem; }

    @media (max-width: 768px) { .cards-grid { grid-template-columns: 1fr; } }
  `]
})
export class StudentProfileComponent implements OnInit {
  profile: StudentProfile | null = null;
  error = '';

  constructor(
    private studentService: StudentService,
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (this.auth.isAdmin()) { this.router.navigate(['/dashboard']); return; }
    this.loadProfile();
  }

  loadProfile(): void {
    this.error = '';
    this.cdr.detectChanges();
    this.studentService.getMyProfile().subscribe({
      next: (data) => { this.profile = data; this.cdr.detectChanges(); },
      error: (err) => { this.error = err.error?.message || 'Failed to load your profile. Please try again.'; this.cdr.detectChanges(); }
    });
  }

  getInitials(): string {
    return (this.profile?.fullName || '').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }
}
