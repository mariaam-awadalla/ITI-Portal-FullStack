import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { DepartmentService } from '../../services/department.service';
import { Department, CreateDepartment, UpdateDepartment } from '../../models/department.model';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page animate-rise">
      <div class="page-header">
        <div>
          <h1>Departments</h1>
          <p>Manage departments and view their courses</p>
        </div>
        <button class="btn btn-primary btn-add" (click)="openAdd()">Add Department</button>
      </div>

      <!-- Alert Banner -->
      <div class="alert-banner" *ngIf="alertMessage" [ngClass]="alertType">
        <span>{{ alertMessage }}</span>
        <button class="btn btn-secondary btn-close-alert" (click)="clearAlert()">✕</button>
      </div>

      <div class="dept-grid">
        <div class="dept-card" *ngFor="let d of departments">
          <div class="dept-card-header">
            <h3>{{ d.name }}</h3>
            <div class="dept-actions">
              <button class="btn-text edit" (click)="openEdit(d)">Edit</button>
              <button class="btn-text delete" (click)="deleteDept(d.id)">Delete</button>
            </div>
          </div>
          <p class="dept-desc">{{ d.description || 'No description' }}</p>
          <p class="dept-location">{{ d.location || 'N/A' }}</p>
          
          <div class="dept-stats">
            <div class="dept-stat">
              <span class="stat-val">{{ d.studentsCount }}</span>
              <span class="stat-lbl">Students</span>
            </div>
            <div class="dept-stat">
              <span class="stat-val">{{ d.coursesCount }}</span>
              <span class="stat-lbl">Courses</span>
            </div>
            <div class="dept-stat">
              <span class="stat-val">{{ d.instructorsCount }}</span>
              <span class="stat-lbl">Instructors</span>
            </div>
          </div>
          
          <a [routerLink]="['/departments', d.id, 'courses']" class="btn btn-secondary view-courses-btn">View Courses</a>
        </div>

        <div class="empty-card" *ngIf="departments.length === 0">
          <span>No departments yet</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Department' : 'Add New Department' }}</h3>
          <button class="btn-close" (click)="closeModal()">✕</button>
        </div>
        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label>Department Name</label>
            <input type="text" [(ngModel)]="form.dept_Name" name="name" required />
          </div>
          <div class="form-group">
            <label>Description</label>
            <input type="text" [(ngModel)]="form.dept_Desc" name="desc" />
          </div>
          <div class="form-group">
            <label>Location</label>
            <input type="text" [(ngModel)]="form.dept_Location" name="location" />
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

    .alert-banner { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 1rem 1.2rem; border-radius: 1rem; margin-bottom: 20px; font-size: 0.95rem; font-weight: 700; border: 1px solid transparent; }
    .alert-banner.success { background: #eff6ff; border-color: #c7d2fe; color: #1d4ed8; }
    .alert-banner.error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
    .btn-close-alert { background: none; border: none; font-size: 1rem; cursor: pointer; color: inherit; padding: 0; opacity: 0.75; }
    .btn-close-alert:hover { opacity: 1; }

    .dept-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 18px; }
    .dept-card { padding: 1.4rem; border-radius: 1.15rem; border: 1px solid #e5e7eb; background: white; box-shadow: 0 16px 35px rgba(15,23,42,0.05); display: flex; flex-direction: column; gap: 1rem; }
    .dept-card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .dept-card h3 { font-size: 1.15rem; font-weight: 800; color: var(--text); margin: 0; }

    .dept-actions { display: flex; gap: 12px; flex-wrap: wrap; }
    .btn-text { background: none; border: none; font-size: 0.92rem; font-weight: 700; cursor: pointer; padding: 0; line-height: 1; }
    .btn-text.edit { color: var(--accent); }
    .btn-text.delete { color: var(--danger); }
    .btn-text:hover { text-decoration: underline; }

    .dept-desc, .dept-location { font-size: 0.95rem; color: var(--muted); margin: 0; line-height: 1.6; }

    .dept-stats { display: flex; gap: 16px; padding: 1rem 0; border-top: 1px solid #e5e7eb; border-bottom: 1px solid #e5e7eb; margin-bottom: 0.75rem; }
    .dept-stat { display: flex; flex-direction: column; align-items: flex-start; flex: 1; gap: 0.25rem; }
    .stat-val { font-size: 1.35rem; font-weight: 800; color: var(--text); }
    .stat-lbl { font-size: 0.78rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; }

    .view-courses-btn { display: inline-flex; align-items: center; justify-content: center; padding: 0.85rem 1rem; border-radius: 0.95rem; background: #f8fafc; color: var(--text); font-size: 0.95rem; font-weight: 700; text-decoration: none; border: 1px solid #e5e7eb; transition: background var(--transition); }
    .view-courses-btn:hover { background: #eef2ff; }

    .empty-card { grid-column: 1 / -1; padding: 3rem; text-align: center; color: var(--muted); background: white; border-radius: 1.25rem; border: 1px solid #e5e7eb; }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15,23,42,0.45); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { width: min(520px, 100%); border-radius: 1.1rem; background: white; border: 1px solid #e5e7eb; box-shadow: 0 26px 70px rgba(15,23,42,0.12); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.2rem 1.25rem; border-bottom: 1px solid #e5e7eb; }
    .modal-header h3 { font-size: 1.05rem; font-weight: 800; margin: 0; color: var(--text); }
    .btn-close { background: none; border: none; font-size: 1rem; color: var(--muted); cursor: pointer; }

    .modal-form { padding: 1.4rem 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .form-group label { font-size: 0.95rem; font-weight: 600; color: var(--text); margin-bottom: 0.5rem; }
    .modal-form input { width: 100%; min-height: 44px; padding: 0.95rem 1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: #f8fafc; font-size: 0.95rem; }
    .modal-form input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px rgba(37,99,235,0.12); }

    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.5rem; }
    .btn-cancel { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: white; color: var(--text); cursor: pointer; font-weight: 700; }
    .btn-submit { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-weight: 700; cursor: pointer; }
    .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }
  `]
})
export class DepartmentsComponent implements OnInit {
  departments: Department[] = [];
  showModal = false;
  editingId: number | null = null;
  submitting = false;
  form: any = { dept_Name: '', dept_Desc: '', dept_Location: '' };
  
  alertMessage: string = '';
  alertType: 'success' | 'error' = 'success';

  constructor(private departmentService: DepartmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadDepartments(); }

  clearAlert(): void {
    this.alertMessage = '';
    this.cdr.detectChanges();
  }

  loadDepartments(): void {
    this.departmentService.getAll(1, 100).subscribe({
      next: res => { this.departments = res.data ?? []; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load departments', err); }
    });
  }

  openAdd(): void {
    this.editingId = null;
    this.form = { dept_Name: '', dept_Desc: '', dept_Location: '' };
    this.showModal = true;
  }

  openEdit(d: Department): void {
    this.editingId = d.id;
    this.form = { dept_Name: d.name, dept_Desc: d.description, dept_Location: d.location };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; this.cdr.detectChanges(); }

  onSubmit(): void {
    this.submitting = true;
    if (this.editingId) {
      this.departmentService.update(this.editingId, this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadDepartments(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    } else {
      this.departmentService.create(this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadDepartments(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    }
  }

  deleteDept(id: number): void {
    if (confirm('Delete this department?')) {
      this.departmentService.delete(id).subscribe({
        next: () => {
          this.alertMessage = 'Department deleted successfully.';
          this.alertType = 'success';
          this.loadDepartments();
        },
        error: (err: HttpErrorResponse) => {
          console.error('Delete error:', err);
          
          this.alertType = 'error';
          
          if (err.error && typeof err.error === 'object' && err.error.message) {
            this.alertMessage = err.error.message;
          } else if (typeof err.error === 'string') {
            this.alertMessage = err.error;
          } else {
            this.alertMessage = 'Cannot delete department. It may have students or courses associated with it.';
          }
          
          this.cdr.detectChanges();
        }
      });
    }
  }
}
