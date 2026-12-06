import { Component, computed, inject, input, OnInit, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ExercisesStore } from '../../data-access/exercises.store';
import { EquipmentType } from '../../models/equipment-type';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Exercise } from '../../models/exercise.model';
import { LucideInfo } from '@lucide/angular';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatSelectModule, LucideInfo],
  selector: 'exercise-browser',
  styleUrl: './exercise-browser.scss',
  templateUrl: './exercise-browser.html',
})
export class ExerciseBrowser implements OnInit {
  variant = input.required<'library' | 'workout-creation'>();
  viewDetails = output();
  addExercise = output<Exercise>();

  exercisesStore = inject(ExercisesStore);
  
  readonly exercises = this.exercisesStore.exercises;
  readonly loading = this.exercisesStore.loading;
  readonly error = this.exercisesStore.error;

  readonly selectedEquipments = new FormControl<EquipmentType[]>([], {nonNullable: true});
  readonly selectedEquipmentValues = toSignal(this.selectedEquipments.valueChanges, {
    initialValue: this.selectedEquipments.value,
  });
  equipmentTypes = Object.keys(EquipmentType);
  readonly selectedMuscleGroups = new FormControl<string[]>([], {nonNullable: true});
  readonly selectedMuscleGroupValues = toSignal(this.selectedMuscleGroups.valueChanges, {
    initialValue: this.selectedMuscleGroups.value,
  });
  muscleGroups = [
    "Abductors",
    "Abs",
    "Adductors",
    "Biceps",
    "Calves",
    "Cardio",
    "Chest",
    "Forearms",
    "Full Body",
    "Glutes",
    "Hamstrings",
    "Lats",
    "Lower Back",
    "Neck",
    "Quadriceps",
    "Shoulders",
    "Traps",
    "Triceps",
    "Upper Back"
  ] //TODO: fetch from BE

  readonly muscleGroupSearch = signal('');

  ngOnInit(): void {
    this.exercisesStore.loadExercises();
  }

  filteredExercises = computed(() => {
    const query = this.muscleGroupSearch().toLowerCase();

    const matches = this.exercises().filter((e) => {
      const selectedEquipments = this.selectedEquipmentValues();
      const selectedMuscleGroups = this.selectedMuscleGroupValues();
      const matchesEquiments = selectedEquipments.length === 0 || selectedEquipments.includes(e.equipmentType);
      const matchesMuscleGroups = selectedMuscleGroups.length === 0 || e.muscleGroups.some(g => selectedMuscleGroups.includes(g.name));

      return matchesEquiments && matchesMuscleGroups
    });

    return query.length ? matches.filter(e =>
      e.name.toLowerCase().includes(query)
    ) : matches;
  });

  getImgPath(assetId: string): string {
    if (["dead-hang", "stair-climber", "incline-treadmill-walk", "handstand-hold"].includes(assetId)) {
      return 'exercises/' + assetId + '/' + assetId + '-main.webp'
    } else {
      return 'exercises/' + assetId + '/' + assetId + '-start.webp'
    }
  }  

  constructor() {}
}
