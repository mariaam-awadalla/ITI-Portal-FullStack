import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../../services/student.service';
import { DepartmentService } from '../../services/department.service';
import { Student, CreateStudent, UpdateStudent } from '../../models/student.model';
import { Department } from '../../models/department.model';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page animate-rise">
      <div class="page-header">
        <div>
          <h1>Students</h1>
          <p>Manage all registered students</p>
        </div>
        <button class="btn btn-primary btn-add" (click)="openAdd()">Add Student</button>
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <div class="search-box">
            <input class="form-control" type="text" [(ngModel)]="searchTerm" (input)="filterStudents()" placeholder="Search students..." />
          </div>
          <span class="record-count">{{ filtered.length }} students</span>
        </div>

        <div class="table-wrapper table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Address</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filtered">
                <td>
                  <span class="name-text">{{ s.fullName }}</span>
                </td>
                <td class="email-cell">{{ s.email }}</td>
                <td><span class="badge">{{ s.age }}</span></td>
                <td>{{ s.address }}</td>
                <td><span class="badge">{{ s.departmentName }}</span></td>
                <td>
                  <div class="action-btns">
                    <button class="btn-text edit" (click)="openEdit(s)">Edit</button>
                    <button class="btn-text delete" (click)="deleteStudent(s.id)">Delete</button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="filtered.length === 0">
                <td colspan="6" class="empty-state">No students found</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Student' : 'Add New Student' }}</h3>
          <button class="btn-close" (click)="closeModal()">✕</button>
        </div>

        <div class="error-box" *ngIf="modalError">{{ modalError }}</div>

        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-row">
            <div class="form-group">
              <label>First Name</label>
              <input type="text" [(ngModel)]="form.st_Fname" name="fname" required />
            </div>
            <div class="form-group">
              <label>Last Name</label>
              <input type="text" [(ngModel)]="form.st_Lname" name="lname" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Age</label>
              <input type="number" [(ngModel)]="form.st_Age" name="age" required />
            </div>
            <div class="form-group">
              <label>Department</label>
              <select [(ngModel)]="form.departmentId" name="dept" required>
                <option [ngValue]="0" disabled>Select department</option>
                <option *ngFor="let d of departments" [ngValue]="d.id">{{ d.name }}</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Address</label>
            <input type="text" [(ngModel)]="form.st_Address" name="address" required />
          </div>
          <div class="form-row" *ngIf="!editingId">
            <div class="form-group">
              <label>Email</label>
              <input type="email" [(ngModel)]="form.email" name="email" required />
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="password" [(ngModel)]="form.password" name="password" required />
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-cancel" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-submit" [disabled]="submitting">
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
    .btn-add { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.85rem 1.25rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-weight: 700; font-size: 0.95rem; cursor: pointer; transition: background var(--transition); }
    .btn-add:hover { background: var(--accent-hover); }

    .table-card { border-radius: 1.25rem; overflow: hidden; background: white; border: 1px solid #e5e7eb; box-shadow: 0 16px 40px rgba(15,23,42,0.05); }
    .table-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 1.1rem 1.25rem; border-bottom: 1px solid #e5e7eb; }
    .search-box input { min-width: 260px; border-radius: 0.9rem; border: 1px solid #d1d5db; padding: 0.9rem 1rem; background: #f8fafc; }
    .search-box input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px rgba(37,99,235,0.12); }
    .record-count { font-size: 0.95rem; color: var(--muted); }

    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; padding: 1rem 1.25rem; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--muted); border-bottom: 1px solid #e5e7eb; background: #f8fafc; }
    td { padding: 1rem 1.25rem; font-size: 0.95rem; color: var(--text); border-bottom: 1px solid #e5e7eb; }
    tr:last-child td { border-bottom: none; }
    .name-text { font-weight: 700; }
    .email-cell { color: var(--muted); }
    .badge { display: inline-flex; align-items: center; padding: 0.45rem 0.75rem; border-radius: 999px; font-size: 0.78rem; border: 1px solid #e5e7eb; background: #f8fafc; color: var(--text); }

    .action-btns { display: flex; gap: 14px; flex-wrap: wrap; }
    .btn-text { background: none; border: none; font-size: 0.92rem; font-weight: 700; cursor: pointer; padding: 0; color: var(--accent); transition: color var(--transition); }
    .btn-text.edit:hover { color: var(--accent-hover); }
    .btn-text.delete { color: var(--danger); }
    .btn-text.delete:hover { text-decoration: underline; }
    .empty-state { text-align: center; padding: 2.5rem !important; color: var(--muted); }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(15, 23, 42, 0.45); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { width: min(520px, 100%); max-height: 90vh; overflow-y: auto; background: white; border-radius: 1rem; border: 1px solid #e5e7eb; box-shadow: 0 26px 60px rgba(15,23,42,0.12); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.2rem 1.25rem; border-bottom: 1px solid #e5e7eb; }
    .modal-header h3 { font-size: 1.05rem; font-weight: 800; color: var(--text); margin: 0; }
    .btn-close { background: none; border: none; font-size: 1rem; cursor: pointer; color: var(--muted); }

    .error-box { margin: 1rem 1.25rem 0; padding: 1rem; border-radius: 0.9rem; background: #fee2e2; border: 1px solid #fecaca; color: #991b1b; font-size: 0.94rem; }
    .modal-form { padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    .form-group label { font-size: 0.95rem; font-weight: 600; color: var(--text); margin-bottom: 0.45rem; }
    .modal-form input, .modal-form select { width: 100%; min-height: 44px; padding: 0.95rem 1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: #f8fafc; font-size: 0.95rem; }
    .modal-form input:focus, .modal-form select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px rgba(37,99,235,0.12); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 0.25rem; }
    .btn-cancel { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: 1px solid #d1d5db; background: white; color: var(--text); font-weight: 700; cursor: pointer; }
    .btn-submit { padding: 0.85rem 1.1rem; border-radius: 0.95rem; border: none; background: var(--accent); color: white; font-weight: 700; cursor: pointer; }
    .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }
  `]
})
export class StudentsComponent implements OnInit {
  students: Student[] = [];
  filtered: Student[] = [];
  departments: Department[] = [];
  searchTerm = '';
  showModal = false;
  editingId: number | null = null;
  modalError = '';
  submitting = false;

  form: any = { st_Fname: '', st_Lname: '', st_Address: '', st_Age: 20, departmentId: 0, email: '', password: '' };

  constructor(private studentService: StudentService, private departmentService: DepartmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadStudents();
    this.departmentService.getAll(1, 100).subscribe({
      next: res => { this.departments = res.data; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load departments', err); }
    });
  }

  loadStudents(): void {
    this.studentService.getAll().subscribe({
      next: data => {
        this.students = Array.isArray(data) ? data : (data as any).data ?? [];
        this.filterStudents();
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load students', err); }
    });
  }

  filterStudents(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered = this.students.filter(s =>
      s.fullName?.toLowerCase().includes(term) ||
      s.email?.toLowerCase().includes(term) ||
      s.departmentName?.toLowerCase().includes(term)
    );
  }

  getInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || '??';
  }

  openAdd(): void {
    this.editingId = null;
    this.form = { st_Fname: '', st_Lname: '', st_Address: '', st_Age: 20, departmentId: 0, email: '', password: '' };
    this.modalError = '';
    this.showModal = true;
  }

  openEdit(s: Student): void {
    this.editingId = s.id;
    const names = s.fullName.split(' ');
    this.form = {
      st_Fname: names[0] || '',
      st_Lname: names.slice(1).join(' ') || '',
      st_Address: s.address,
      st_Age: s.age,
      departmentId: s.departmentId,
      email: '', password: ''
    };
    this.modalError = '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.cdr.detectChanges();
  }

  onSubmit(): void {
    this.modalError = '';
    this.submitting = true;

    if (this.editingId) {
      const dto: UpdateStudent = {
        st_Fname: this.form.st_Fname,
        st_Lname: this.form.st_Lname,
        st_Address: this.form.st_Address,
        st_Age: this.form.st_Age,
        departmentId: this.form.departmentId
      };
      this.studentService.update(this.editingId, dto).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadStudents(); },
        error: (err) => { this.submitting = false; this.modalError = err.error?.message || 'Update failed'; this.cdr.detectChanges(); }
      });
    } else {
      const dto: CreateStudent = { ...this.form };
      this.studentService.create(dto).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadStudents(); },
        error: (err) => {
          this.submitting = false;
          if (err.error?.errors) {
            this.modalError = Array.isArray(err.error.errors) ? err.error.errors.join(', ') : JSON.stringify(err.error.errors);
          } else {
            this.modalError = err.error?.message || 'Creation failed';
          }
          this.cdr.detectChanges();
        }
      });
    }
  }

  deleteStudent(id: number): void {
    if (confirm('Are you sure you want to delete this student?')) {
      this.studentService.delete(id).subscribe(() => this.loadStudents());
    }
  }
}
