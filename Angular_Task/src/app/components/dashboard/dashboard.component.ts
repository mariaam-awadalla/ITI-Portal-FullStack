import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { StudentService } from '../../services/student.service';
import { DepartmentService } from '../../services/department.service';
import { CourseService } from '../../services/course.service';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dash animate-rise">
      <div class="welcome">
        <h1>Welcome, {{ userName }}</h1>
      </div>
      
      <div class="stats">
        <div class="stat-card">
          <div class="stat-num">{{ sCount }}</div>
          <div class="stat-lbl">Total Students</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ dCount }}</div>
          <div class="stat-lbl">Departments</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ cCount }}</div>
          <div class="stat-lbl">Courses</div>
        </div>
      </div>

      <div class="recent-section" *ngIf="recentStudents.length">
        <h2>Recent Registrations</h2>
        <div class="recent-list">
          <div class="recent-item" *ngFor="let s of recentStudents">
            <div class="ri-info">
              <span class="ri-name">{{ s.fullName }}</span>
              <span class="ri-dept">{{ s.departmentName }}</span>
            </div>
            <span class="ri-email">{{ s.email }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dash { max-width: 1000px; margin: 0 auto; padding-top: 20px; }
    .welcome { margin-bottom: 28px; }
    .welcome h1 { font-size: clamp(2rem, 2.5vw, 2.5rem); font-weight: 800; color: var(--text); margin: 0; }
    .stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; margin-bottom: 34px; }
    .stat-card { display: flex; flex-direction: column; justify-content: center; gap: 1rem; padding: 28px; border-radius: 1.25rem; background: white; border: 1px solid #e5e7eb; box-shadow: 0 14px 40px rgba(15,23,42,0.06); }
    .stat-num { font-size: 2.1rem; font-weight: 800; color: var(--text); margin: 0; }
    .stat-lbl { font-size: 0.85rem; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em; }
    .recent-section h2 { font-size: 1.05rem; font-weight: 700; color: var(--text); margin: 0 0 20px 0; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.9rem; }
    .recent-list { display: flex; flex-direction: column; gap: 12px; }
    .recent-item { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 1.1rem 1.2rem; background: white; border-radius: 1rem; border: 1px solid #e5e7eb; transition: transform var(--transition), box-shadow var(--transition); }
    .recent-item:hover { transform: translateY(-1px); box-shadow: 0 12px 30px rgba(15,23,42,0.06); }
    .ri-info { display: flex; flex-direction: column; gap: 0.25rem; }
    .ri-name { font-size: 1rem; font-weight: 700; color: var(--text); }
    .ri-dept { font-size: 0.9rem; color: var(--muted); }
    .ri-email { font-size: 0.95rem; color: var(--muted); }
    @media (max-width: 768px) { .stats { grid-template-columns: 1fr; } .recent-item { flex-direction: column; align-items: stretch; } }
  `]
})
export class DashboardComponent implements OnInit {
  userName = ''; sCount = 0; dCount = 0; cCount = 0;
  recentStudents: Student[] = [];
  constructor(private auth: AuthService, private ss: StudentService, private ds: DepartmentService, private cs: CourseService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void {
    this.userName = this.auth.getStoredName() || 'Admin';
    this.ss.getAll().subscribe({
      next: d => {
        const list = Array.isArray(d) ? d : (d as any).data ?? [];
        this.sCount = list.length;
        this.recentStudents = list.slice(-5).reverse();
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load students', err); }
    });
    this.ds.getAll().subscribe({
      next: d => {
        this.dCount = d.total ?? (d as any).data?.length ?? 0;
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load departments', err); }
    });
    this.cs.getAll().subscribe({
      next: d => {
        const list = Array.isArray(d) ? d : (d as any).data ?? [];
        this.cCount = list.length;
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load courses', err); }
    });
  }
}
