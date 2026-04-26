import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GradeService, Grade, GradeComponent } from '../services/grade';
import { StudentService } from '../services/student';

@Component({
  selector: 'app-grade-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grades-container">
      <header class="header">
        <button class="btn-back" (click)="goBack()">← Back</button>
        <h1>Grade Management: {{ studentName }}</h1>
      </header>

      <div class="subjects-tabs" *ngIf="subjects.length > 0">
        <button 
          *ngFor="let subject of subjects" 
          class="tab-btn"
          [class.active]="selectedSubject === subject"
          (click)="selectSubject(subject)"
        >
          {{ subject }}
        </button>
      </div>

      <div class="grades-content" *ngIf="selectedSubject">
        <div class="grade-section">
          <h3>Quizzes</h3>
          <div class="grade-items">
            <div class="grade-item" *ngFor="let quiz of currentGrades.quizzes; let i = index">
              <input [(ngModel)]="currentGrades.quizzes[i].name" placeholder="Quiz Name">
              <input type="number" [(ngModel)]="currentGrades.quizzes[i].score" placeholder="Score">
              <span>/</span>
              <input type="number" [(ngModel)]="currentGrades.quizzes[i].maxScore" placeholder="Max Score">
              <button (click)="removeQuiz(i)" class="btn-remove">×</button>
            </div>
            <button (click)="addQuiz()" class="btn-add-item">+ Add Quiz</button>
          </div>
        </div>

        <div class="grade-section">
          <h3>Assignments</h3>
          <div class="grade-items">
            <div class="grade-item" *ngFor="let assignment of currentGrades.assignments; let i = index">
              <input [(ngModel)]="currentGrades.assignments[i].name" placeholder="Assignment Name">
              <input type="number" [(ngModel)]="currentGrades.assignments[i].score" placeholder="Score">
              <span>/</span>
              <input type="number" [(ngModel)]="currentGrades.assignments[i].maxScore" placeholder="Max Score">
              <button (click)="removeAssignment(i)" class="btn-remove">×</button>
            </div>
            <button (click)="addAssignment()" class="btn-add-item">+ Add Assignment</button>
          </div>
        </div>

        <div class="grade-section">
          <h3>Exams</h3>
          <div class="grade-items">
            <div class="grade-item" *ngFor="let exam of currentGrades.exams; let i = index">
              <input [(ngModel)]="currentGrades.exams[i].name" placeholder="Exam Name">
              <input type="number" [(ngModel)]="currentGrades.exams[i].score" placeholder="Score">
              <span>/</span>
              <input type="number" [(ngModel)]="currentGrades.exams[i].maxScore" placeholder="Max Score">
              <button (click)="removeExam(i)" class="btn-remove">×</button>
            </div>
            <button (click)="addExam()" class="btn-add-item">+ Add Exam</button>
          </div>
        </div>

        <div class="final-grade">
          <h3>Final Grade: <span [class]="getGradeClass(currentGrades.finalGrade)">{{ currentGrades.finalGrade }}%</span></h3>
          <button class="btn-save" (click)="saveGrades()">Save Grades</button>
        </div>
      </div>

      <div class="empty-state" *ngIf="subjects.length === 0">
        <p>No subjects enrolled for this student.</p>
      </div>
    </div>
  `,
  styles: [`
    .grades-container {
      flex: 1;
      padding: 30px;
      background: #f5f9e8;
      min-height: 100vh;
    }

    .header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #2d8a3e;
    }

    .btn-back {
      padding: 10px 20px;
      background: #666;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
    }

    .header h1 {
      margin: 0;
      color: #1a5f2a;
    }

    .subjects-tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }

    .tab-btn {
      padding: 12px 24px;
      background: white;
      border: 2px solid #2d8a3e;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
      transition: all 0.3s;
    }

    .tab-btn:hover {
      background: #e8f5e9;
    }

    .tab-btn.active {
      background: #2d8a3e;
      color: white;
    }

    .grades-content {
      background: white;
      padding: 25px;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    .grade-section {
      margin-bottom: 30px;
    }

    .grade-section h3 {
      color: #1a5f2a;
      margin-bottom: 15px;
    }

    .grade-items {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .grade-item {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .grade-item input {
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 5px;
    }

    .grade-item input:first-child {
      flex: 2;
    }

    .grade-item input[type="number"] {
      width: 80px;
    }

    .btn-add-item {
      padding: 8px 15px;
      background: #4caf50;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      margin-top: 10px;
    }

    .btn-remove {
      padding: 5px 10px;
      background: #f44336;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
    }

    .final-grade {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 2px solid #eee;
      text-align: center;
    }

    .final-grade h3 span {
      font-size: 32px;
      font-weight: bold;
    }

    .final-grade h3 span.grade-A { color: #4caf50; }
    .final-grade h3 span.grade-B { color: #8bc34a; }
    .final-grade h3 span.grade-C { color: #ffc107; }
    .final-grade h3 span.grade-D { color: #ff9800; }
    .final-grade h3 span.grade-F { color: #f44336; }

    .btn-save {
      margin-top: 20px;
      padding: 12px 30px;
      background: #2d8a3e;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
      font-size: 16px;
    }

    .empty-state {
      text-align: center;
      padding: 60px;
      background: white;
      border-radius: 10px;
      color: #999;
    }
  `]
})
export class GradeManagerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private gradeService = inject(GradeService);
  private studentService = inject(StudentService);
  
  studentId = '';
  studentName = '';
  subjects: string[] = [];
  selectedSubject = '';
  currentGrades: Grade = {
    studentId: '',
    subject: '',
    quizzes: [],
    assignments: [],
    exams: [],
    finalGrade: 0
  };

  ngOnInit() {
    this.studentId = this.route.snapshot.paramMap.get('id') || '';
    this.loadStudent();
  }

  loadStudent() {
    this.studentService.getStudent(this.studentId).subscribe({
      next: (student) => {
        this.studentName = student.name;
        this.subjects = student.enrolledSubjects;
        if (this.subjects.length > 0) {
          this.selectedSubject = this.subjects[0];
          this.loadGrades();
        }
      },
      error: (error) => console.error('Error loading student:', error)
    });
  }

  loadGrades() {
    this.gradeService.getGradesByStudent(this.studentId).subscribe({
      next: (grade) => {
        if (grade && grade.subject === this.selectedSubject) {
          this.currentGrades = grade;
        } else {
          this.currentGrades = {
            studentId: this.studentId,
            subject: this.selectedSubject,
            quizzes: [],
            assignments: [],
            exams: [],
            finalGrade: 0
          };
        }
      },
      error: () => {
        this.currentGrades = {
          studentId: this.studentId,
          subject: this.selectedSubject,
          quizzes: [],
          assignments: [],
          exams: [],
          finalGrade: 0
        };
      }
    });
  }

  selectSubject(subject: string) {
    this.selectedSubject = subject;
    this.loadGrades();
  }

  addQuiz() {
    this.currentGrades.quizzes.push({ name: '', score: 0, maxScore: 100 });
  }

  removeQuiz(index: number) {
    this.currentGrades.quizzes.splice(index, 1);
  }

  addAssignment() {
    this.currentGrades.assignments.push({ name: '', score: 0, maxScore: 100 });
  }

  removeAssignment(index: number) {
    this.currentGrades.assignments.splice(index, 1);
  }

  addExam() {
    this.currentGrades.exams.push({ name: '', score: 0, maxScore: 100 });
  }

  removeExam(index: number) {
    this.currentGrades.exams.splice(index, 1);
  }

  calculateFinalGrade() {
    let totalScore = 0;
    let totalMax = 0;
    
    [...this.currentGrades.quizzes, ...this.currentGrades.assignments, ...this.currentGrades.exams].forEach(item => {
      totalScore += item.score;
      totalMax += item.maxScore;
    });
    
    this.currentGrades.finalGrade = totalMax > 0 ? (totalScore / totalMax) * 100 : 0;
  }

  saveGrades() {
    this.calculateFinalGrade();
    this.gradeService.saveGrade(this.currentGrades).subscribe({
      next: () => {
        alert('Grades saved successfully!');
        this.goBack();
      },
      error: (error) => console.error('Error saving grades:', error)
    });
  }

  getGradeClass(grade: number): string {
    if (grade >= 90) return 'grade-A';
    if (grade >= 80) return 'grade-B';
    if (grade >= 70) return 'grade-C';
    if (grade >= 60) return 'grade-D';
    return 'grade-F';
  }

  goBack() {
    this.router.navigate(['/']);
  }
}