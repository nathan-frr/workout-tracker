import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkoutCreate } from './workout-create';

describe('WorkoutCreate', () => {
  let component: WorkoutCreate;
  let fixture: ComponentFixture<WorkoutCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkoutCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkoutCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a title error when the invalid title is touched', () => {
    component.workoutForm.controls.title.markAsTouched();
    fixture.detectChanges();

    const titleInput: HTMLInputElement = fixture.nativeElement.querySelector('#title');
    expect(titleInput.classList.contains('input-invalid')).toBeTruthy();
    expect(titleInput.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Please enter a title');
  });
});
