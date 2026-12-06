import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkoutExerciseEditor } from './workout-exercise-editor';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Exercise } from '../../../exercises/models/exercise.model';
import { EquipmentType } from '../../../exercises/models/equipment-type';
import { TrackingMode } from '../../../exercises/models/tracking-mode';

describe('WorkoutExerciseEditor', () => {
  let component: WorkoutExerciseEditor;
  let fixture: ComponentFixture<WorkoutExerciseEditor>;
  const mockExercise: Exercise = {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Bench Press',
      description: 'Barbell chest press.',
      equipmentType: EquipmentType.Barbell,
      mediaUrl: null,
      assetId: null,
      trackingMode: TrackingMode.RepsAndWeight,
      isBuiltIn: true,
      muscleGroups: [
        { id: 1, name: 'Chest', role: 'Primary' },
      ],
    };

  const createMockForm = () => new FormGroup({
    sets: new FormArray([]),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkoutExerciseEditor, ReactiveFormsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkoutExerciseEditor);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('exercise' , mockExercise);
    fixture.componentRef.setInput('exerciseForm' , createMockForm());
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows an error when a required metric is invalid and touched', () => {
    component.addSet();
    fixture.detectChanges();

    component.sets.at(0).controls.reps.markAsTouched();
    fixture.detectChanges();

    const repsInput: HTMLInputElement = fixture.nativeElement.querySelector('#set-1-reps');
    expect(repsInput.classList.contains('input-invalid')).toBeTruthy();
    expect(repsInput.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Please enter a value.');
  });

  it('requires whole numbers for reps but allows decimal weights', () => {
    component.addSet();
    const set = component.sets.at(0);
    set.controls.reps.setValue(2.5);
    set.controls.weight.setValue(2.5);

    expect(set.controls.reps.hasError('integer')).toBeTruthy();
    expect(set.controls.weight.valid).toBeTruthy();

    set.controls.weight.setValue(2.555);
    expect(set.controls.weight.hasError('decimalPlaces')).toBeTruthy();
  });
});
