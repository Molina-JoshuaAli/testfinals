import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SectionService, Section } from '../services/section';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="sidebar">
      <div class="logo">
        <h2>📚 Grades.io</h2>
        <p>Student Management System</p>
      </div>
      
      <div class="create-section">
        <input 
          type="text" 
          [(ngModel)]="newSectionName" 
          placeholder="New section name"
          (keyup.enter)="createSection()"
        >
        <button (click)="createSection()" class="btn-create">+ Create Section</button>
      </div>

      <nav class="nav-links" *ngIf="sections.length > 0">
        <h3>Your Sections</h3>
        <a 
          *ngFor="let section of sections" 
          [routerLink]="['/sections', section._id]"
          routerLinkActive="active"
        >
          📖 {{ section.name }}
        </a>
      </nav>

      <div class="sidebar-footer" *ngIf="sections.length === 0">
        <p>No sections yet.<br>Create your first section!</p>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      width: 280px;
      background: linear-gradient(135deg, #1a5f2a 0%, #0d3b17 100%);
      color: white;
      height: 100vh;
      position: fixed;
      left: 0;
      top: 0;
      padding: 20px;
      overflow-y: auto;
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
      z-index: 100;
    }

    .logo {
      text-align: center;
      padding-bottom: 20px;
      border-bottom: 2px solid #2d8a3e;
      margin-bottom: 20px;
    }

    .logo h2 {
      margin: 0;
      font-size: 24px;
    }

    .logo p {
      margin: 5px 0 0;
      font-size: 12px;
      opacity: 0.8;
    }

    .create-section {
      margin-bottom: 30px;
    }

    .create-section input {
      width: 100%;
      padding: 10px;
      margin-bottom: 10px;
      border: 1px solid #2d8a3e;
      border-radius: 5px;
      background: white;
      box-sizing: border-box;
    }

    .btn-create {
      width: 100%;
      padding: 10px;
      background: #2d8a3e;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: bold;
      transition: all 0.3s;
    }

    .btn-create:hover {
      background: #3aad4e;
      transform: translateY(-2px);
    }

    .nav-links h3 {
      margin: 0 0 10px 0;
      font-size: 14px;
      opacity: 0.9;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .nav-links a {
      display: block;
      padding: 10px 15px;
      margin: 5px 0;
      color: white;
      text-decoration: none;
      border-radius: 5px;
      transition: all 0.3s;
      font-size: 14px;
    }

    .nav-links a:hover {
      background: #2d8a3e;
      transform: translateX(5px);
    }

    .nav-links a.active {
      background: #3aad4e;
      font-weight: bold;
      border-left: 3px solid #ffd700;
    }

    .sidebar-footer {
      position: absolute;
      bottom: 20px;
      left: 20px;
      right: 20px;
      text-align: center;
      font-size: 12px;
      opacity: 0.7;
    }

    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
        transition: transform 0.3s;
      }
      
      .sidebar.open {
        transform: translateX(0);
      }
    }
  `]
})
export class SidebarComponent implements OnInit {
  private sectionService = inject(SectionService);
  private router = inject(Router);
  
  sections: Section[] = [];
  newSectionName = '';

  ngOnInit() {
    this.loadSections();
    
    // Refresh sections when navigating
    this.router.events.subscribe(() => {
      this.loadSections();
    });
  }

  loadSections() {
    this.sectionService.getSections().subscribe({
      next: (data) => {
        this.sections = data;
      },
      error: (error) => console.error('Error loading sections:', error)
    });
  }

  createSection() {
    if (this.newSectionName.trim()) {
      this.sectionService.createSection({ name: this.newSectionName }).subscribe({
        next: (section) => {
          this.newSectionName = '';
          this.loadSections();
          // Navigate to the new section
          this.router.navigate(['/sections', section._id]);
        },
        error: (error) => console.error('Error creating section:', error)
      });
    }
  }
}