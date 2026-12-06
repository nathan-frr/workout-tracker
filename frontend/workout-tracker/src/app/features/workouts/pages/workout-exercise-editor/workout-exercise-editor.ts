import { Component, inject, input, OnInit, output } from '@angular/core';
import { FormBuilder, ValidatorFn, Validators, ReactiveFormsModule } from '@angular/forms';
import { Exercise } from '../../../exercises/models/exercise.model';
import { TRACKING_MODE_FIELDS, TrackingField } from '../../../exercises/models/tracking-mode';
import { SetForm, WorkoutExerciseForm } from '../../models/workout-form';
import { LucideMinus, LucideTrash } from '@lucide/angular';

const integerValidator: ValidatorFn = control =>
  control.value === null || Number.isInteger(control.value)
    ? null
    : { integer: true };

const decimalPlacesValidator: ValidatorFn = control => {
  const value = control.value;
  const decimalPlaces = value === null ? 0 : String(value).split('.')[1]?.length ?? 0;

  return decimalPlaces <= 2 ? null : { decimalPlaces: true };
};

@Component({
  imports: [ReactiveFormsModule, LucideMinus, LucideTrash],
  selector: 'workout-exercise-editor',
  styleUrl: './workout-exercise-editor.scss',
  templateUrl: './workout-exercise-editor.html',
})
export class WorkoutExerciseEditor implements OnInit {
  exercise = input.required<Exercise>();
  exerciseForm = input.required<WorkoutExerciseForm>();
  deleteExercise = output();

  private fb = inject(FormBuilder);

  ngOnInit(): void {
    this.addSet();
  }

  get sets(): WorkoutExerciseForm['controls']['sets'] {
    return this.exerciseForm().controls.sets;
  }

  get metrics(): TrackingField[] {
    return TRACKING_MODE_FIELDS[this.exercise().trackingMode];
  }

  isIntegerMetric(metric: TrackingField): boolean {
    return metric === 'reps' || metric === 'durationInSeconds';
  }

  addSet(): void {
    this.sets.push(this.createSetForm());
  }

  delete(): void {
    this.deleteExercise.emit();
  }

  deleteSet(set: SetForm): void {
    const setOrder = set.controls.setNumber.value;
    this.sets.removeAt(setOrder - 1);

    for (let setForm of this.sets.controls) {
      if (setForm.controls.setNumber.value > setOrder) {
        const currentOrder = setForm.controls.setNumber.value;
        setForm.controls.setNumber.setValue(currentOrder - 1);
      }
    }

  }

  createSetForm(): SetForm {
    const fields = TRACKING_MODE_FIELDS[this.exercise().trackingMode];
    const validatorsFor = (field: TrackingField) => fields.includes(field)
      ? [
          Validators.required,
          Validators.min(0),
          ...(this.isIntegerMetric(field) ? [integerValidator] : [decimalPlacesValidator]),
        ]
      : [];

    return this.fb.group({
      setNumber: this.fb.nonNullable.control(this.sets.length + 1, [Validators.required, Validators.min(1)]),
      reps: this.fb.control<number | null>(null, validatorsFor('reps')),
      weight: this.fb.control<number | null>(null, validatorsFor('weight')),
      durationInSeconds: this.fb.control<number | null>(null, validatorsFor('durationInSeconds')),
      distanceInMeters: this.fb.control<number | null>(null, validatorsFor('distanceInMeters')),
      isCompleted: this.fb.nonNullable.control(true),
      notes: this.fb.control<string | null>(null),
    });
  }
}
