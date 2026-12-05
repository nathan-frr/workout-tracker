import { Component, inject, OnInit } from '@angular/core';
import { ExerciseListComponent } from '../exercises/pages/exercise-list/exercise-list';
import { WorkoutCreate } from '../workouts/pages/workout-create/workout-create';
import { WorkoutsStore } from '../workouts/data-access/workouts.store';
import { Router } from '@angular/router';
import { WorkoutSession } from '../workouts/models/workout-session.model';

@Component({
  selector: 'app-home-screen',
  templateUrl: './home-screen.html',
  styleUrls: ['./home-screen.scss'],
  imports: [ExerciseListComponent, WorkoutCreate],
})
export class HomeScreen implements OnInit {
  workoutsStore = inject(WorkoutsStore);
  private router = inject(Router);

  readonly workouts = this.workoutsStore.workouts;
  readonly loading = this.workoutsStore.loading;
  readonly error = this.workoutsStore.error;

  lastWorkout: WorkoutSession | null = null;

  ngOnInit(): void {
    this.workoutsStore.loadWorkouts();

    if (this.workouts().length) {
      this.lastWorkout = this.workouts()[0];
    }
  }
  
  goToWorkouts(): void {
    this.router.navigate(['/workouts']);
  }
}