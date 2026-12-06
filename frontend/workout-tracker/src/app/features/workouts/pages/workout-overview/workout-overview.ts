import { Component, ElementRef, inject, OnInit, viewChild } from '@angular/core';
import { WorkoutsStore } from '../../data-access/workouts.store';
import { Router } from '@angular/router';
import { LucideTrash } from '@lucide/angular';

@Component({
  imports: [LucideTrash],
  selector: 'workout-overview',
  styleUrl: './workout-overview.scss',
  templateUrl: './workout-overview.html',
})
export class WorkoutOverview implements OnInit {
  workoutsStore = inject(WorkoutsStore);
  private router = inject(Router);

  readonly workouts = this.workoutsStore.workouts;
  readonly loading = this.workoutsStore.loading;
  readonly error = this.workoutsStore.error;

  readonly confirmationDialog = viewChild.required<ElementRef<HTMLDialogElement>>('confirmationDialog');

  selectedWorkoutId = '';

  ngOnInit(): void {
    this.workoutsStore.loadWorkouts();
  }

  constructor() {}

  createWorkout(): void {
    this.router.navigate(['/workouts/new']);
  }

  openConfirmationModal(id: string): void {
    this.selectedWorkoutId = id;
    this.confirmationDialog().nativeElement.showModal();
  }

  deleteWorkout(id: string): void {
    this.workoutsStore.deleteWorkout(id).subscribe({
      next: () => {
        this.confirmationDialog().nativeElement.close();
        console.log("Workout deleted")

      },
      error: (e) => {
        console.log("Error", e)
      }
    })
  }
}
