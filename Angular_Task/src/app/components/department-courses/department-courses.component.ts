import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DepartmentService } from '../../services/department.service';
import { CourseService } from '../../services/course.service';
import { Department } from '../../models/department.model';
import { Course, CreateCourse } from '../../models/course.model';

@Component({
  selector: 'app-department-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page animate-rise">
      <a routerLink="/departments" class="back-link">
        &larr; Back to Departments
      </a>

      <div class="dept-banner" *ngIf="department">
        <div>
          <h1>{{ department.name }}</h1>
          <p>{{ department.description || 'No description' }} &middot; {{ department.location }}</p>
        </div>
      </div>

      <div class="section-header">
        <h2>Courses ({{ courses.length }})</h2>
        <button class="btn btn-primary btn-add" (click)="openAdd()">Add Course</button>
      </div>

      <div class="courses-list">
        <div class="course-item" *ngFor="let c of courses">
          <div class="course-item-info">
            <span class="course-item-name">{{ c.name }}</span>
            <span class="course-item-dur">{{ c.duration }} hours</span>
          </div>
          <button class="btn-text delete" (click)="deleteCourse(c.id)">Delete</button>
        </div>
        <div class="empty-state" *ngIf="courses.length === 0">
          No courses in this department yet. Add one!
        </div>
      </div>
    </div>

    <!-- Add Course Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Add Course to {{ department?.name }}</h3>
          <button class="btn-close" (click)="closeModal()">✕</button>
        </div>
        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label>Course Name</label>
            <input type="text" [(ngModel)]="form.crs_Name" name="name" required />
          </div>
          <div class="form-group">
            <label>Duration (hours)</label>
            <input type="number" [(ngModel)]="form.crs_Duration" name="duration" required />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-cancel" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary btn-submit" [disabled]="submitting">
              {{ submitting ? 'Adding...' : 'Add Course' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 900px; margin: 0 auto; padding-top: 20px; }
    .back-link { display: inline-flex; align-items: center; color: var(--accent); text-decoration: none; font-size: 0.95rem; font-weight: 700; margin-bottom: 24px; }
    .back-link:hover { text-decoration: underline; }
    
    .dept-banner { padding: 1.5rem 1.4rem; background: white; border-radius: 1.1rem; border: 1px solid #e5e7eb; margin-bottom: 32px; box-shadow: 0 14px 35px rgba(15,23,42,0.05); }
    .dept-banner h1 { font-size: 2rem; font-weight: 800; color: var(--text); margin: 0 0 0.65rem 0; }
    .dept-banner p { font-size: 0.98rem; color: var(--muted); margin: 0; }
    
    .section-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 18px; border-bottom: 1px solid #e5e7eb; padding-bottom: 1rem; }
    .section-header h2 { font-size: 1.1rem; font-weight: 800; color: var(--text); margin: 0; }
    
    .btn-add { padding: 0.85rem 1.25rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-weight: 700; font-size: 0.95rem; cursor: pointer; }
    .btn-add:hover { background: var(--accent-hover); }
    
    .courses-list { display: flex; flex-direction: column; gap: 12px; }
    .course-item { display: flex; align-items: center; justify-content: space-between; padding: 1.15rem 1.25rem; background: white; border-radius: 1rem; border: 1px solid #e5e7eb; box-shadow: 0 12px 28px rgba(15,23,42,0.05); }
    
    .course-item-info { display: flex; flex-direction: column; gap: 0.35rem; }
    .course-item-name { font-weight: 700; font-size: 1rem; color: var(--text); }
    .course-item-dur { font-size: 0.95rem; color: var(--muted); }
    
    .btn-text { background: none; border: none; font-size: 0.95rem; font-weight: 700; cursor: pointer; padding: 0; color: var(--danger); }
    .btn-text.delete:hover { text-decoration: underline; }
    
    .empty-state { padding: 2.5rem; text-align: center; color: var(--muted); background: white; border-radius: 1rem; border: 1px dashed #e5e7eb; }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15,23,42,0.45); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { width: min(440px, 100%); background: white; border-radius: 1rem; border: 1px solid #e5e7eb; box-shadow: 0 24px 70px rgba(15,23,42,0.12); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.2rem 1.25rem; border-bottom: 1px solid #e5e7eb; }
    .modal-header h3 { font-size: 1.05rem; font-weight: 800; margin: 0; color: var(--text); }
    .btn-close { background: none; border: none; font-size: 1rem; cursor: pointer; color: var(--muted); }
    
    .modal-form { padding: 1.3rem 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .form-group label { font-size: 0.95rem; font-weight: 600; color: var(--text); margin-bottom: 0.45rem; }
    .modal-form input { width: 100%; min-height: 44px; padding: 0.95rem 1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: #f8fafc; font-size: 0.95rem; }
    .modal-form input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px rgba(37,99,235,0.12); }
    
    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
    .btn-cancel { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: white; color: var(--text); font-weight: 700; cursor: pointer; }
    .btn-submit { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-weight: 700; cursor: pointer; }
    .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }
  `]
})
export class DepartmentCoursesComponent implements OnInit {
  departmentId: number = 0;
  department: Department | null = null;
  courses: Course[] = [];
  showModal = false;
  submitting = false;
  form: any = { crs_Name: '', crs_Duration: 30 };

  constructor(
    private route: ActivatedRoute,
    private departmentService: DepartmentService,
    private courseService: CourseService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.departmentId = +this.route.snapshot.paramMap.get('id')!;
    this.departmentService.getById(this.departmentId).subscribe({
      next: d => { this.department = d; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load department', err); }
    });
    this.loadCourses();
  }

  loadCourses(): void {
    this.departmentService.getCourses(this.departmentId).subscribe({
      next: data => {
        this.courses = Array.isArray(data) ? data : (data as any).data ?? [];
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load courses', err); }
    });
  }

  openAdd(): void {
    this.form = { crs_Name: '', crs_Duration: 30 };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; this.cdr.detectChanges(); }

  onSubmit(): void {
    this.submitting = true;
    const dto: CreateCourse = {
      crs_Name: this.form.crs_Name,
      crs_Duration: this.form.crs_Duration,
      departmentId: this.departmentId
    };
    this.courseService.create(dto).subscribe({
      next: () => { this.submitting = false; this.closeModal(); this.loadCourses(); },
      error: () => { this.submitting = false; this.cdr.detectChanges(); }
    });
  }

  deleteCourse(id: number): void {
    if (confirm('Delete this course?')) {
      this.courseService.delete(id).subscribe({
        next: () => this.loadCourses(),
        error: err => { console.error('Failed to delete course', err); }
      });
    }
  }
}
