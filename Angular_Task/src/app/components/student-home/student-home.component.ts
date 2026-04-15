import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';
import { StudentProfile } from '../../models/student.model';

@Component({
  selector: 'app-student-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Loading -->
    <div class="loading-screen" *ngIf="!profile && !error">
      <p>Loading...</p>
    </div>

    <!-- Error -->
    <div class="error-screen" *ngIf="error">
      <div class="error-box">
        <h3>Error</h3>
        <p>{{ error }}</p>
        <button class="btn-retry" (click)="load()">Retry</button>
      </div>
    </div>

    <!-- Home Page -->
    <div class="home animate-rise" *ngIf="profile">

      <div class="hero animate-fade-in">
        <div class="hero-inner">
          <div class="hero-text">
            <span>{{ greeting }}</span>
            <h1>{{ profile.fullName }}</h1>
            <p>Welcome back to your ITI Portal.</p>
            <div class="hero-chips">
              <div class="chip">Department: {{ profile.departmentName }}</div>
              <div class="chip">Courses: {{ profile.courses?.length || 0 }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-tile">
          <div class="stat-text">
            <span class="stat-num">{{ profile.courses?.length || 0 }}</span>
            <span class="stat-lbl">Total Courses</span>
          </div>
        </div>
        <div class="stat-tile">
          <div class="stat-text">
            <span class="stat-num dept-num">{{ profile.departmentName }}</span>
            <span class="stat-lbl">Department</span>
          </div>
        </div>
        <div class="stat-tile">
          <div class="stat-text">
            <span class="stat-num">{{ totalHours }}</span>
            <span class="stat-lbl">Total Hours</span>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2>Your Department</h2>
        </div>
        <div class="dept-banner">
          <div class="dept-banner-left">
            <div>
              <h3 class="dept-banner-name">{{ profile.departmentName }}</h3>
              <p class="dept-banner-desc">{{ profile.departmentDescription || 'No description' }}</p>
              <p class="dept-location" *ngIf="profile.departmentLocation">Location: {{ profile.departmentLocation }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2>Department Courses</h2>
          <span class="courses-count-badge">{{ profile.courses?.length || 0 }} courses</span>
        </div>

        <div class="courses-grid" *ngIf="profile.courses?.length">
          <div class="course-card" *ngFor="let c of profile.courses; let i = index">
            <div class="course-card-top">
              <div class="course-num">#{{ i + 1 }}</div>
            </div>
            <h4 class="course-card-name">{{ c.name }}</h4>
            <div class="course-card-dur">{{ c.duration }} hours</div>
          </div>
        </div>

        <div class="no-courses" *ngIf="!profile.courses?.length">
          <p>No courses in your department yet.</p>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .loading-screen, .error-screen { padding: 3rem 1rem; text-align: center; }
    .error-box { max-width: 440px; margin: 0 auto; border: 1px solid #fb7185; padding: 1.4rem; border-radius: 1rem; background: #fef2f2; color: #b91c1c; }
    .btn-retry { margin-top: 1rem; padding: 0.9rem 1.2rem; border: 1px solid #dc2626; background: white; color: #b91c1c; cursor: pointer; border-radius: 0.95rem; font-weight: 700; }

    .home { max-width: 1060px; margin: 0 auto; padding-top: 20px; }

    .hero { border: 1px solid #e5e7eb; border-radius: 1.25rem; margin-bottom: 24px; padding: 2rem; background: white; box-shadow: 0 18px 44px rgba(15,23,42,0.06); }
    .hero-inner { display: flex; align-items: center; justify-content: space-between; gap: 28px; }
    .hero-text span { font-size: 0.9rem; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.18em; }
    .hero-text h1 { font-size: clamp(2.4rem, 4vw, 3.25rem); font-weight: 800; margin: 0.5rem 0; color: var(--text); }
    .hero-text p { font-size: 1rem; color: var(--muted); margin-bottom: 1.3rem; }

    .hero-chips { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .chip { padding: 0.7rem 1rem; border-radius: 999px; font-size: 0.9rem; font-weight: 700; background: #f8fafc; border: 1px solid #e5e7eb; color: var(--text); }

    .stats-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 24px; }
    .stat-tile { padding: 1.4rem; background: white; border-radius: 1.15rem; border: 1px solid #e5e7eb; box-shadow: 0 14px 35px rgba(15,23,42,0.05); }
    .stat-text { display: flex; flex-direction: column; gap: 0.5rem; }
    .stat-num { font-size: 2rem; font-weight: 800; color: var(--text); }
    .stat-lbl { font-size: 0.9rem; color: var(--muted); font-weight: 700; }

    .section { background: white; border-radius: 1.15rem; border: 1px solid #e5e7eb; padding: 1.6rem; margin-bottom: 20px; }
    .section-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 1.25rem; border-bottom: 1px solid #e5e7eb; padding-bottom: 1rem; }
    .section-header h2 { font-size: 1.1rem; font-weight: 800; color: var(--text); margin: 0; }
    .courses-count-badge { font-size: 0.88rem; font-weight: 700; color: var(--text); background: #f8fafc; border: 1px solid #e5e7eb; padding: 0.55rem 0.85rem; border-radius: 999px; }

    .dept-banner-left { display: flex; flex-direction: column; gap: 0.9rem; }
    .dept-banner-name { font-size: 1.25rem; font-weight: 800; color: var(--text); margin: 0; }
    .dept-banner-desc { font-size: 0.98rem; color: var(--muted); margin: 0; line-height: 1.7; }
    .dept-location { font-size: 0.95rem; color: var(--muted); margin: 0; font-weight: 600; }

    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px; }
    .course-card { background: white; border-radius: 1rem; border: 1px solid #e5e7eb; padding: 1.2rem; box-shadow: 0 14px 30px rgba(15,23,42,0.05); }
    .course-card-top { display: flex; justify-content: flex-end; }
    .course-num { font-size: 0.9rem; font-weight: 700; color: var(--muted); margin-bottom: 0.85rem; }
    .course-card-name { font-size: 1rem; font-weight: 800; color: var(--text); margin: 0 0 0.95rem 0; }
    .course-card-dur { font-size: 0.95rem; color: var(--muted); }

    .no-courses { padding: 2.5rem; text-align: center; color: var(--muted); border: 1px dashed #e5e7eb; border-radius: 1rem; }

    @media (max-width: 768px) { .stats-row { grid-template-columns: 1fr; } .hero-inner { flex-direction: column; align-items: flex-start; } }
  `]
})
export class StudentHomeComponent implements OnInit {
  profile: StudentProfile | null = null;
  error = '';
  greeting = '';

  constructor(
    private studentService: StudentService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    const hr = new Date().getHours();
    this.greeting = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  }

  ngOnInit(): void {
    if (!this.auth.isAdmin()) {
      this.load();
    }
  }

  load(): void {
    this.error = '';
    this.cdr.detectChanges();
    this.studentService.getMyProfile().subscribe({
      next: data => {
        this.profile = data;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = err.error?.message || 'Failed to load data';
        this.cdr.detectChanges();
      }
    });
  }

  get totalHours(): number {
    if (!this.profile?.courses) return 0;
    return this.profile.courses.reduce((a, b) => a + (b.duration || 0), 0);
  }
}
 