import { Component, inject, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { StudentService, Student } from '../services/student';
import { SectionService, Section } from '../services/section';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="student-form-container" [class.modal]="isModal">
      <div class="form-header">
        <h2>{{ isEditing ? 'Edit Student' : 'Add New Student' }}</h2>
        <button *ngIf="isModal" class="close-btn" (click)="onClose()">×</button>
      </div>

      <form [formGroup]="studentForm" (ngSubmit)="onSubmit()">
        <!-- Student Name -->
        <div class="form-group">
          <label for="name">Student Name *</label>
          <input
            type="text"
            id="name"
            formControlName="name"
            placeholder="Enter student's full name"
            [class.error]="studentForm.get('name')?.invalid && studentForm.get('name')?.touched"
          >
          <div class="error-message" *ngIf="studentForm.get('name')?.invalid && studentForm.get('name')?.touched">
            <span *ngIf="studentForm.get('name')?.errors?.['required']">Name is required</span>
            <span *ngIf="studentForm.get('name')?.errors?.['minlength']">Name must be at least 2 characters</span>
          </div>
        </div>

        <!-- Student Email -->
        <div class="form-group">
          <label for="email">Email Address *</label>
          <input
            type="email"
            id="email"
            formControlName="email"
            placeholder="student@example.com"
            [class.error]="studentForm.get('email')?.invalid && studentForm.get('email')?.touched"
          >
          <div class="error-message" *ngIf="studentForm.get('email')?.invalid && studentForm.get('email')?.touched">
            <span *ngIf="studentForm.get('email')?.errors?.['required']">Email is required</span>
            <span *ngIf="studentForm.get('email')?.errors?.['email']">Please enter a valid email address</span>
          </div>
        </div>

        <!-- Section Selection -->
        <div class="form-group">
          <label for="sectionId">Section/Class *</label>
          <select
            id="sectionId"
            formControlName="sectionId"
            [class.error]="studentForm.get('sectionId')?.invalid && studentForm.get('sectionId')?.touched"
          >
            <option value="">Select a section</option>
            <option *ngFor="let section of sections" [value]="section._id">
              {{ section.name }}
            </option>
          </select>
          <div class="error-message" *ngIf="studentForm.get('sectionId')?.invalid && studentForm.get('sectionId')?.touched">
            Please select a section
          </div>
        </div>

        <!-- Enrolled Subjects -->
        <div class="form-group">
          <label>Enrolled Subjects *</label>
          <div class="subjects-container">
            <div class="subject-input-group">
              <input
                type="text"
                [(ngModel)]="newSubject"
                [ngModelOptions]="{standalone: true}"
                placeholder="Enter subject name"
                (keyup.enter)="addSubject()"
              >
              <button type="button" class="add-subject-btn" (click)="addSubject()">+ Add</button>
            </div>
            
            <div class="subjects-list">
              <div class="subject-tag" *ngFor="let subject of subjectsList; let i = index">
                <span>{{ subject }}</span>
                <button type="button" class="remove-subject" (click)="removeSubject(i)">×</button>
              </div>
            </div>
            
            <div class="error-message" *ngIf="subjectsList.length === 0 && (studentForm.get('enrolledSubjects')?.touched || formSubmitted)">
              At least one subject is required
            </div>
          </div>
        </div>

        <!-- Student ID (for editing) -->
        <input type="hidden" formControlName="_id">

        <!-- Form Actions -->
        <div class="form-actions">
          <button type="submit" class="btn-save" [disabled]="studentForm.invalid || subjectsList.length === 0">
            {{ isEditing ? 'Update Student' : 'Save Student' }}
          </button>
          <button type="button" class="btn-cancel" (click)="resetForm()">Reset</button>
          <button type="button" class="btn-cancel" *ngIf="isModal" (click)="onClose()">Cancel</button>
        </div>
      </form>

      <!-- Success Message -->
      <div class="success-message" *ngIf="showSuccess">
        {{ successMessage }}
      </div>
    </div>
  `,
  styles: [`
    .student-form-container {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      max-width: 600px;
      margin: 0 auto;
    }

    .student-form-container.modal {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 90%;
      max-width: 600px;
      max-height: 90vh;
      overflow-y: auto;
      z-index: 1000;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
      padding-bottom: 15px;
      border-bottom: 2px solid #2d8a3e;
    }

    .form-header h2 {
      margin: 0;
      color: #1a5f2a;
      font-size: 24px;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 30px;
      cursor: pointer;
      color: #999;
      transition: color 0.3s;
    }

    .close-btn:hover {
      color: #f44336;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      color: #333;
      font-weight: 500;
      font-size: 14px;
    }

    .form-group input,
    .form-group select {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      transition: all 0.3s;
      box-sizing: border-box;
    }

    .form-group input:focus,
    .form-group select:focus {
      outline: none;
      border-color: #2d8a3e;
      box-shadow: 0 0 0 2px rgba(45, 138, 62, 0.1);
    }

    .form-group input.error,
    .form-group select.error {
      border-color: #f44336;
    }

    .error-message {
      color: #f44336;
      font-size: 12px;
      margin-top: 5px;
    }

    .subjects-container {
      border: 1px solid #ddd;
      border-radius: 6px;
      padding: 10px;
    }

    .subject-input-group {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
    }

    .subject-input-group input {
      flex: 1;
      padding: 8px 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }

    .add-subject-btn {
      padding: 8px 15px;
      background: #4caf50;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      transition: background 0.3s;
    }

    .add-subject-btn:hover {
      background: #45a049;
    }

    .subjects-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
      min-height: 40px;
    }

    .subject-tag {
      background: #e8f5e9;
      color: #2d8a3e;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 13px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .remove-subject {
      background: none;
      border: none;
      color: #f44336;
      cursor: pointer;
      font-size: 18px;
      padding: 0;
      width: 20px;
      height: 20px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: background 0.3s;
    }

    .remove-subject:hover {
      background: rgba(244, 67, 54, 0.1);
    }

    .form-actions {
      display: flex;
      gap: 10px;
      margin-top: 25px;
      padding-top: 20px;
      border-top: 1px solid #eee;
    }

    .btn-save, .btn-cancel {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.3s;
    }

    .btn-save {
      background: #2d8a3e;
      color: white;
      flex: 1;
    }

    .btn-save:hover:not(:disabled) {
      background: #3aad4e;
      transform: translateY(-2px);
    }

    .btn-save:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .btn-cancel {
      background: #f5f5f5;
      color: #666;
    }

    .btn-cancel:hover {
      background: #e0e0e0;
    }

    .success-message {
      margin-top: 15px;
      padding: 10px;
      background: #e8f5e9;
      color: #2d8a3e;
      border-radius: 6px;
      text-align: center;
      animation: fadeIn 0.3s;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class StudentFormComponent implements OnInit {
  @Input() studentData: Student | null = null;
  @Input() sectionId: string | null = null;
  @Input() isModal = false;
  @Output() studentSaved = new EventEmitter<Student>();
  @Output() close = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private sectionService = inject(SectionService);

  studentForm: FormGroup;
  sections: Section[] = [];
  subjectsList: string[] = [];
  newSubject = '';
  isEditing = false;
  showSuccess = false;
  successMessage = '';
  formSubmitted = false;

  constructor() {
    this.studentForm = this.fb.group({
      _id: [''],
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      sectionId: ['', Validators.required],
      enrolledSubjects: [[]]
    });
  }

  ngOnInit() {
    this.loadSections();
    
    if (this.sectionId) {
      this.studentForm.patchValue({ sectionId: this.sectionId });
    }

    if (this.studentData) {
      this.isEditing = true;
      this.studentForm.patchValue({
        _id: this.studentData._id,
        name: this.studentData.name,
        email: this.studentData.email,
        sectionId: this.studentData.sectionId,
        enrolledSubjects: this.studentData.enrolledSubjects
      });
      this.subjectsList = [...this.studentData.enrolledSubjects];
      this.studentForm.patchValue({ enrolledSubjects: this.subjectsList });
    }
  }

  loadSections() {
    this.sectionService.getSections().subscribe({
      next: (data) => {
        this.sections = data;
      },
      error: (error) => {
        console.error('Error loading sections:', error);
      }
    });
  }

  addSubject() {
    if (this.newSubject.trim() && !this.subjectsList.includes(this.newSubject.trim())) {
      this.subjectsList.push(this.newSubject.trim());
      this.studentForm.patchValue({ enrolledSubjects: this.subjectsList });
      this.newSubject = '';
    }
  }

  removeSubject(index: number) {
    this.subjectsList.splice(index, 1);
    this.studentForm.patchValue({ enrolledSubjects: this.subjectsList });
  }

  onSubmit() {
    this.formSubmitted = true;
    
    if (this.studentForm.invalid || this.subjectsList.length === 0) {
      return;
    }

    const studentData = {
      ...this.studentForm.value,
      enrolledSubjects: this.subjectsList
    };

    if (this.isEditing && studentData._id) {
      // Update existing student
      this.studentService.updateStudent(studentData._id, studentData).subscribe({
        next: (response) => {
          this.showSuccessMessage('Student updated successfully!');
          this.studentSaved.emit(response);
          if (!this.isModal) {
            setTimeout(() => this.resetForm(), 2000);
          } else {
            setTimeout(() => this.onClose(), 2000);
          }
        },
        error: (error) => {
          console.error('Error updating student:', error);
          this.showSuccessMessage('Error updating student. Please try again.');
        }
      });
    } else {
      // Create new student
      delete studentData._id;
      this.studentService.createStudent(studentData).subscribe({
        next: (response) => {
          this.showSuccessMessage('Student added successfully!');
          this.studentSaved.emit(response);
          if (!this.isModal) {
            setTimeout(() => this.resetForm(), 2000);
          } else {
            setTimeout(() => this.onClose(), 2000);
          }
        },
        error: (error) => {
          console.error('Error creating student:', error);
          this.showSuccessMessage('Error creating student. Please try again.');
        }
      });
    }
  }

  resetForm() {
    this.studentForm.reset();
    this.subjectsList = [];
    this.newSubject = '';
    this.formSubmitted = false;
    
    if (this.sectionId) {
      this.studentForm.patchValue({ sectionId: this.sectionId });
    }
    
    // Clear validation errors
    Object.keys(this.studentForm.controls).forEach(key => {
      this.studentForm.get(key)?.markAsUntouched();
    });
  }

  onClose() {
    this.close.emit();
  }

  private showSuccessMessage(message: string) {
    this.successMessage = message;
    this.showSuccess = true;
    setTimeout(() => {
      this.showSuccess = false;
    }, 3000);
  }
}