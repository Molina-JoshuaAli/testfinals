import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface GradeComponent {
  score: number;
  maxScore: number;
  name: string;
}

export interface Grade {
  _id?: string;
  studentId: string;
  subject: string;
  quizzes: GradeComponent[];
  assignments: GradeComponent[];
  exams: GradeComponent[];
  finalGrade: number;
}

@Injectable({
  providedIn: 'root'
})
export class GradeService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/grades';

  getGradesByStudent(studentId: string): Observable<Grade> {
    return this.http.get<Grade>(`${this.apiUrl}/student/${studentId}`);
  }

  saveGrade(grade: Grade): Observable<Grade> {
    return this.http.post<Grade>(this.apiUrl, grade);
  }
}