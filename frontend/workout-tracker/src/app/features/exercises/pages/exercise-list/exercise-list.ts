import { Component } from '@angular/core';
import { ExerciseBrowser } from '../exercise-browser/exercise-browser';

@Component({
  selector: 'exercise-list',
  imports: [ExerciseBrowser],
  templateUrl: './exercise-list.html',
  styleUrl: './exercise-list.scss',
})
export class ExerciseListComponent {
  constructor() {}
}