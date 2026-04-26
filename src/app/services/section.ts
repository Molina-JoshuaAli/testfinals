import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Section {
  _id?: string;
  name: string;
  createdAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class SectionService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/sections';

  getSections(): Observable<Section[]> {
    return this.http.get<Section[]>(this.apiUrl);
  }

  createSection(section: Section): Observable<Section> {
    return this.http.post<Section>(this.apiUrl, section);
  }

  updateSection(id: string, section: Section): Observable<Section> {
    return this.http.put<Section>(`${this.apiUrl}/${id}`, section);
  }

  deleteSection(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}