import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course.service';
import { DepartmentService } from '../../services/department.service';
import { Course, CreateCourse, UpdateCourse } from '../../models/course.model';
import { Department } from '../../models/department.model';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page animate-rise">
      <div class="page-header">
        <div>
          <h1>Courses</h1>
          <p>Manage all available courses</p>
        </div>
        <button class="btn btn-primary btn-add" (click)="openAdd()">Add Course</button>
      </div>

      <div class="courses-grid">
        <div class="course-card" *ngFor="let c of courses">
          <div class="course-top">
            <h3>{{ c.name }}</h3>
            <div class="course-actions">
              <button class="btn-text edit" (click)="openEdit(c)">Edit</button>
              <button class="btn-text delete" (click)="deleteCourse(c.id)">Delete</button>
            </div>
          </div>
          <div class="course-meta">
            <span class="badge duration">{{ c.duration }} hrs</span>
            <span class="badge dept">{{ c.departmentName }}</span>
          </div>
        </div>

        <div class="empty-card" *ngIf="courses.length === 0">
          <span>No courses yet</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Course' : 'Add New Course' }}</h3>
          <button class="btn-close" (click)="closeModal()">✕</button>
        </div>
        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label>Course Name</label>
            <input type="text" [(ngModel)]="form.crs_Name" name="name" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Duration (hours)</label>
              <input type="number" [(ngModel)]="form.crs_Duration" name="duration" required />
            </div>
            <div class="form-group">
              <label>Department</label>
              <select [(ngModel)]="form.departmentId" name="dept" required>
                <option [ngValue]="0" disabled>Select department</option>
                <option *ngFor="let d of departments" [ngValue]="d.id">{{ d.name }}</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-cancel" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary btn-submit" [disabled]="submitting">
              {{ submitting ? 'Saving...' : (editingId ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 1200px; margin: 0 auto; padding-top: 20px; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .page-header h1 { font-size: clamp(1.9rem, 2.5vw, 2.5rem); font-weight: 800; color: var(--text); margin: 0; }
    .page-header p { color: var(--muted); font-size: 0.95rem; margin: 0; }
    .btn-add { display: inline-flex; align-items: center; justify-content: center; padding: 0.9rem 1.3rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-weight: 700; cursor: pointer; transition: background var(--transition); }
    .btn-add:hover { background: var(--accent-hover); }

    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 18px; }
    .course-card { background: white; border-radius: 1.15rem; border: 1px solid #e5e7eb; padding: 1.5rem; box-shadow: 0 14px 40px rgba(15,23,42,0.05); display: flex; flex-direction: column; gap: 1rem; }
    .course-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .course-card h3 { font-size: 1.1rem; font-weight: 800; color: var(--text); margin: 0; }

    .course-actions { display: flex; gap: 12px; flex-wrap: wrap; }
    .btn-text { background: none; border: none; font-size: 0.92rem; font-weight: 700; cursor: pointer; padding: 0; color: var(--accent); transition: color var(--transition); }
    .btn-text.edit:hover { color: var(--accent-hover); }
    .btn-text.delete { color: var(--danger); }
    .btn-text.delete:hover { text-decoration: underline; }

    .course-meta { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .badge { display: inline-flex; align-items: center; padding: 0.45rem 0.75rem; border-radius: 999px; font-size: 0.78rem; font-weight: 700; border: 1px solid #e5e7eb; background: #f8fafc; color: var(--text); }
    .empty-card { grid-column: 1 / -1; padding: 3rem; text-align: center; color: var(--muted); background: white; border-radius: 1.25rem; border: 1px solid #e5e7eb; }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15,23,42,0.45); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { width: min(520px, 100%); border-radius: 1rem; background: white; border: 1px solid #e5e7eb; box-shadow: 0 26px 70px rgba(15,23,42,0.12); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.2rem 1.25rem; border-bottom: 1px solid #e5e7eb; }
    .modal-header h3 { font-size: 1.05rem; font-weight: 800; margin: 0; color: var(--text); }
    .btn-close { background: none; border: none; font-size: 1rem; cursor: pointer; color: var(--muted); }

    .modal-form { padding: 1.4rem 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    .form-group label { font-size: 0.95rem; font-weight: 600; color: var(--text); margin-bottom: 0.45rem; }
    .modal-form input, .modal-form select { width: 100%; min-height: 44px; padding: 0.95rem 1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: #f8fafc; font-size: 0.95rem; }
    .modal-form input:focus, .modal-form select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px rgba(37,99,235,0.12); }

    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
    .btn-cancel { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: white; color: var(--text); font-weight: 700; cursor: pointer; }
    .btn-submit { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-weight: 700; cursor: pointer; }
    .btn-submit:disabled { opacity: 0.65; }
  `]
})
export class CoursesComponent implements OnInit {
  courses: Course[] = [];
  departments: Department[] = [];
  showModal = false;
  editingId: number | null = null;
  submitting = false;
  form: any = { crs_Name: '', crs_Duration: 30, departmentId: 0 };

  constructor(private courseService: CourseService, private departmentService: DepartmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadCourses();
    this.departmentService.getAll(1, 100).subscribe({
      next: res => { this.departments = res.data; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load departments', err); }
    });
  }

  loadCourses(): void {
    this.courseService.getAll().subscribe({
      next: data => {
        this.courses = Array.isArray(data) ? data : (data as any).data ?? [];
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load courses', err); }
    });
  }

  openAdd(): void {
    this.editingId = null;
    this.form = { crs_Name: '', crs_Duration: 30, departmentId: 0 };
    this.showModal = true;
  }

  openEdit(c: Course): void {
    this.editingId = c.id;
    this.form = { crs_Name: c.name, crs_Duration: c.duration, departmentId: c.departmentId };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; this.cdr.detectChanges(); }

  onSubmit(): void {
    this.submitting = true;
    if (this.editingId) {
      this.courseService.update(this.editingId, this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadCourses(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    } else {
      this.courseService.create(this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadCourses(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    }
  }

  deleteCourse(id: number): void {
    if (confirm('Delete this course?')) {
      this.courseService.delete(id).subscribe(() => this.loadCourses());
    }
  }
}
