import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExerciseBrowser } from './exercise-browser';

describe('ExerciseBrowser', () => {
  let component: ExerciseBrowser;
  let fixture: ComponentFixture<ExerciseBrowser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExerciseBrowser],
    }).compileComponents();

    fixture = TestBed.createComponent(ExerciseBrowser);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
