import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { StudentService, Student } from '../services/student';
import { SectionService, Section } from '../services/section';
import { StudentFormComponent } from '../student-form/student-form';

@Component({
  selector: 'app-section-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StudentFormComponent],
  template: `
    <div class="main-content">
      <header class="header">
        <div class="header-title">
          <h1>{{ currentSectionName || 'Grade Management System' }}</h1>
          <p *ngIf="currentSectionName" class="section-subtitle">Manage students and their grades</p>
        </div>
        <div class="header-actions">
          <button class="btn-add-section" (click)="showCreateSection = !showCreateSection">
            + New Section
          </button>
          <button class="btn-add-student" (click)="openStudentForm()" *ngIf="currentSectionId">
            + Add Student
          </button>
        </div>
      </header>

      <!-- Create Section Form -->
      <div class="form-card" *ngIf="showCreateSection">
        <h3>Create New Section</h3>
        <form (ngSubmit)="createSection()">
          <input 
            type="text" 
            [(ngModel)]="newSectionName" 
            name="sectionName"
            placeholder="Enter section name (e.g., BSIT-2A, CS-101)" 
            required
          >
          <div class="form-actions">
            <button type="submit" class="btn-save">Create Section</button>
            <button type="button" class="btn-cancel" (click)="showCreateSection = false">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Sections Grid -->
      <div class="sections-grid">
        <div class="section-card" *ngFor="let section of sections" 
             [class.active]="currentSectionId === section._id"
             (click)="selectSection(section)">
          <div class="section-header">
            <h3>{{ section.name }}</h3>
            <div class="section-actions">
              <button class="btn-edit-section" (click)="editSection(section); $event.stopPropagation()">✏️</button>
              <button class="btn-delete-section" (click)="deleteSection(section._id!); $event.stopPropagation()">🗑️</button>
            </div>
          </div>
          <div class="section-stats">
            <span>📚 {{ getStudentCount(section._id!) }} Students</span>
          </div>
        </div>
      </div>

      <!-- Edit Section Modal -->
      <div class="modal" *ngIf="editingSection" (click)="closeEditModal($event)">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Edit Section</h3>
            <button class="close-btn" (click)="editingSection = null">×</button>
          </div>
          <form (ngSubmit)="updateSection()">
            <input 
              type="text" 
              [(ngModel)]="editingSection.name" 
              name="editSectionName"
              placeholder="Section name" 
              required
            >
            <div class="form-actions">
              <button type="submit" class="btn-save">Update</button>
              <button type="button" class="btn-cancel" (click)="editingSection = null">Cancel</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Student Form Modal -->
      <div class="modal" *ngIf="showStudentForm" (click)="closeStudentForm($event)">
        <div class="modal-content large" (click)="$event.stopPropagation()">
          <app-student-form 
            [sectionId]="currentSectionId"
            [studentData]="selectedStudent"
            [isModal]="true"
            (studentSaved)="onStudentSaved($event)"
            (close)="closeStudentForm()">
          </app-student-form>
        </div>
      </div>

      <!-- Students List for Selected Section -->
      <div class="students-section" *ngIf="currentSectionId">
        <div class="students-header">
          <h2>Students in {{ currentSectionName }}</h2>
          <div class="search-box">
            <input 
              type="text" 
              [(ngModel)]="searchTerm" 
              placeholder="Search students..."
              (input)="filterStudents()"
            >
          </div>
        </div>

        <div class="students-grid" *ngIf="filteredStudents.length > 0">
          <div class="student-card" *ngFor="let student of filteredStudents">
            <div class="student-info">
              <h3>{{ student.name }}</h3>
              <p>{{ student.email }}</p>
              <div class="subjects">
                <span class="subject-tag" *ngFor="let subject of student.enrolledSubjects">
                  {{ subject }}
                </span>
              </div>
            </div>
            <div class="student-actions">
              <button class="btn-grade" [routerLink]="['/grades', student._id]">
                📊 Manage Grades
              </button>
              <button class="btn-edit" (click)="editStudent(student)">
                ✏️ Edit
              </button>
              <button class="btn-delete" (click)="deleteStudent(student._id!)">
                🗑️ Delete
              </button>
            </div>
          </div>
        </div>

        <div class="empty-state" *ngIf="filteredStudents.length === 0 && students.length > 0">
          <p>No students match "{{ searchTerm }}"</p>
        </div>

        <div class="empty-state" *ngIf="students.length === 0">
          <p>No students yet. Click "Add Student" to get started!</p>
        </div>
      </div>

      <!-- Welcome Screen when no section selected -->
      <div class="welcome-screen" *ngIf="!currentSectionId && sections.length > 0">
        <div class="welcome-content">
          <h2>👋 Welcome to Grades.io</h2>
          <p>Select a section from above to start managing students and their grades</p>
        </div>
      </div>

      <div class="empty-state" *ngIf="sections.length === 0 && !showCreateSection">
        <p>No sections yet. Click "New Section" to create your first class!</p>
      </div>
    </div>
  `,
  styles: [`
    .main-content {
      flex: 1;
      padding: 30px;
      background: #f5f9e8;
      min-height: 100vh;
      margin-left: 280px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #2d8a3e;
      flex-wrap: wrap;
      gap: 15px;
    }

    .header-title h1 {
      margin: 0;
      color: #1a5f2a;
      font-size: 28px;
    }

    .section-subtitle {
      margin: 5px 0 0;
      color: #666;
      font-size: 14px;
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }

    .btn-add-section, .btn-add-student {
      padding: 10px 20px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
      transition: all 0.3s;
    }

    .btn-add-section {
      background: #2196f3;
      color: white;
    }

    .btn-add-student {
      background: #2d8a3e;
      color: white;
    }

    .btn-add-section:hover, .btn-add-student:hover {
      transform: translateY(-2px);
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }

    .form-card {
      background: white;
      padding: 25px;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 30px;
    }

    .form-card h3 {
      margin: 0 0 20px 0;
      color: #1a5f2a;
    }

    .form-card input {
      width: 100%;
      padding: 12px;
      margin-bottom: 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      box-sizing: border-box;
    }

    .sections-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .section-card {
      background: white;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      cursor: pointer;
      transition: all 0.3s;
      border: 2px solid transparent;
    }

    .section-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 5px 20px rgba(0,0,0,0.15);
    }

    .section-card.active {
      border-color: #2d8a3e;
      background: #f0f9f0;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .section-header h3 {
      margin: 0;
      color: #1a5f2a;
      font-size: 18px;
    }

    .section-actions {
      display: flex;
      gap: 5px;
    }

    .btn-edit-section, .btn-delete-section {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 18px;
      padding: 5px;
      border-radius: 5px;
      transition: background 0.3s;
    }

    .btn-edit-section:hover {
      background: #e3f2fd;
    }

    .btn-delete-section:hover {
      background: #ffebee;
    }

    .section-stats {
      color: #666;
      font-size: 14px;
    }

    .students-section {
      margin-top: 40px;
      padding-top: 30px;
      border-top: 2px solid #e0e0e0;
    }

    .students-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
      flex-wrap: wrap;
      gap: 15px;
    }

    .students-header h2 {
      margin: 0;
      color: #1a5f2a;
    }

    .search-box input {
      padding: 10px 15px;
      border: 1px solid #ddd;
      border-radius: 5px;
      width: 250px;
      font-size: 14px;
    }

    .students-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .student-card {
      background: white;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      transition: all 0.3s;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .student-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 5px 15px rgba(0,0,0,0.15);
    }

    .student-info h3 {
      margin: 0 0 5px 0;
      color: #1a5f2a;
    }

    .student-info p {
      margin: 0 0 10px 0;
      color: #666;
      font-size: 14px;
    }

    .subjects {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    .subject-tag {
      background: #e8f5e9;
      color: #2d8a3e;
      padding: 3px 8px;
      border-radius: 3px;
      font-size: 11px;
    }

    .student-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .btn-grade, .btn-edit, .btn-delete {
      padding: 6px 12px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-size: 12px;
      font-weight: bold;
      transition: all 0.3s;
    }

    .btn-grade {
      background: #2196f3;
      color: white;
    }

    .btn-edit {
      background: #ff9800;
      color: white;
    }

    .btn-delete {
      background: #f44336;
      color: white;
    }

    .btn-grade:hover, .btn-edit:hover, .btn-delete:hover {
      transform: scale(1.05);
    }

    .form-actions {
      display: flex;
      gap: 10px;
    }

    .btn-save, .btn-cancel {
      padding: 10px 20px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
    }

    .btn-save {
      background: #2d8a3e;
      color: white;
    }

    .btn-cancel {
      background: #ccc;
      color: #666;
    }

    .modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 10px;
      padding: 25px;
      max-width: 500px;
      width: 90%;
    }

    .modal-content.large {
      max-width: 600px;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .modal-header h3 {
      margin: 0;
      color: #1a5f2a;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #999;
    }

    .close-btn:hover {
      color: #f44336;
    }

    .welcome-screen {
      text-align: center;
      padding: 60px;
      background: white;
      border-radius: 10px;
      margin-top: 40px;
    }

    .welcome-content h2 {
      color: #1a5f2a;
      margin-bottom: 10px;
    }

    .welcome-content p {
      color: #666;
    }

    .empty-state {
      text-align: center;
      padding: 60px;
      background: white;
      border-radius: 10px;
      color: #999;
    }

    @media (max-width: 768px) {
      .main-content {
        margin-left: 0;
        padding: 20px;
      }
      
      .header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .students-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class SectionListComponent implements OnInit, OnDestroy {
  private sectionService = inject(SectionService);
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  
  sections: Section[] = [];
  students: Student[] = [];
  filteredStudents: Student[] = [];
  currentSectionId: string | null = null;
  currentSectionName: string = '';
  showCreateSection = false;
  showStudentForm = false;
  editingSection: Section | null = null;
  selectedStudent: Student | null = null;
  newSectionName = '';
  searchTerm = '';
  private studentMap: Map<string, Student[]> = new Map();

  ngOnInit() {
    this.loadSections();
    
    this.route.params.subscribe(params => {
      const sectionId = params['id'];
      if (sectionId && sectionId !== this.currentSectionId) {
        this.currentSectionId = sectionId;
        this.loadStudentsForSection(sectionId);
      } else if (!sectionId) {
        this.currentSectionId = null;
        this.currentSectionName = '';
        this.students = [];
        this.filteredStudents = [];
      }
    });
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  loadSections() {
    this.sectionService.getSections().subscribe({
      next: (data) => {
        this.sections = data;
        
        // If we have a current section ID but it's not in the loaded sections, clear it
        if (this.currentSectionId && !this.sections.find(s => s._id === this.currentSectionId)) {
          this.currentSectionId = null;
          this.currentSectionName = '';
          this.students = [];
          this.filteredStudents = [];
        }
        
        // If no section is selected and we have sections, optionally select first
        if (!this.currentSectionId && this.sections.length > 0) {
          // Don't auto-select - let user choose
        }
      },
      error: (error) => console.error('Error loading sections:', error)
    });
  }

  loadStudentsForSection(sectionId: string) {
    // Check cache first
    if (this.studentMap.has(sectionId)) {
      this.students = this.studentMap.get(sectionId)!;
      this.filteredStudents = [...this.students];
      const section = this.sections.find(s => s._id === sectionId);
      this.currentSectionName = section ? section.name : '';
      return;
    }

    this.studentService.getStudentsBySection(sectionId).subscribe({
      next: (data) => {
        this.students = data;
        this.filteredStudents = [...data];
        this.studentMap.set(sectionId, data);
        const section = this.sections.find(s => s._id === sectionId);
        this.currentSectionName = section ? section.name : '';
      },
      error: (error) => console.error('Error loading students:', error)
    });
  }

  selectSection(section: Section) {
    if (this.currentSectionId === section._id) {
      // If clicking the same section, do nothing
      return;
    }
    this.currentSectionId = section._id!;
    this.currentSectionName = section.name;
    this.loadStudentsForSection(section._id!);
    // Update URL without reloading
    this.router.navigate(['/sections', section._id]);
  }

  createSection() {
    if (this.newSectionName.trim()) {
      this.sectionService.createSection({ name: this.newSectionName }).subscribe({
        next: (section) => {
          this.newSectionName = '';
          this.showCreateSection = false;
          this.loadSections();
          // Auto-select the new section
          this.selectSection(section);
        },
        error: (error) => console.error('Error creating section:', error)
      });
    }
  }

  editSection(section: Section) {
    this.editingSection = { ...section };
  }

  updateSection() {
    if (this.editingSection && this.editingSection._id && this.editingSection.name.trim()) {
      const updatedSection = { ...this.editingSection };
      this.sectionService.updateSection(this.editingSection._id, this.editingSection).subscribe({
        next: () => {
          this.loadSections();
          this.editingSection = null;
          if (this.currentSectionId === updatedSection._id) {
            this.currentSectionName = updatedSection.name;
          }
        },
        error: (error) => console.error('Error updating section:', error)
      });
    }
  }

  deleteSection(id: string) {
    if (confirm('Are you sure you want to delete this section? This will also delete all students in this section.')) {
      this.sectionService.deleteSection(id).subscribe({
        next: () => {
          this.loadSections();
          if (this.currentSectionId === id) {
            this.currentSectionId = null;
            this.currentSectionName = '';
            this.students = [];
            this.filteredStudents = [];
            this.router.navigate(['/sections']);
          }
          this.studentMap.delete(id);
        },
        error: (error) => console.error('Error deleting section:', error)
      });
    }
  }

  getStudentCount(sectionId: string): number {
    if (this.studentMap.has(sectionId)) {
      return this.studentMap.get(sectionId)!.length;
    }
    return 0;
  }

  openStudentForm() {
    this.selectedStudent = null;
    this.showStudentForm = true;
  }

  editStudent(student: Student) {
    this.selectedStudent = student;
    this.showStudentForm = true;
  }

  onStudentSaved(student: Student) {
    // Refresh students for current section
    if (this.currentSectionId) {
      this.studentMap.delete(this.currentSectionId);
      this.loadStudentsForSection(this.currentSectionId);
    }
    this.showStudentForm = false;
    this.selectedStudent = null;
  }

  deleteStudent(id: string) {
    if (confirm('Are you sure you want to delete this student?')) {
      this.studentService.deleteStudent(id).subscribe({
        next: () => {
          if (this.currentSectionId) {
            this.studentMap.delete(this.currentSectionId);
            this.loadStudentsForSection(this.currentSectionId);
          }
        },
        error: (error) => console.error('Error deleting student:', error)
      });
    }
  }

  filterStudents() {
    if (!this.searchTerm.trim()) {
      this.filteredStudents = [...this.students];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredStudents = this.students.filter(student => 
        student.name.toLowerCase().includes(term) || 
        student.email.toLowerCase().includes(term) ||
        student.enrolledSubjects.some(subject => subject.toLowerCase().includes(term))
      );
    }
  }

  closeStudentForm(event?: MouseEvent) {
    this.showStudentForm = false;
    this.selectedStudent = null;
  }

  closeEditModal(event?: MouseEvent) {
    if (event?.target === event?.currentTarget) {
      this.editingSection = null;
    }
  }
}