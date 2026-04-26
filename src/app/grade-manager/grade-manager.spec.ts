import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GradeManager } from './grade-manager';

describe('GradeManager', () => {
  let component: GradeManager;
  let fixture: ComponentFixture<GradeManager>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GradeManager]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GradeManager);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
