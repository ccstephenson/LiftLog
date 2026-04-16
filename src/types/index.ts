/**
 * TypeScript interfaces used across LiftLog.
 *
 * This file defines the main data shapes for:
 * - exercise data coming from the API
 * - workouts built by the user
 * - logged workout history
 * - filter state used in the search page
 */

// Represents a single exercise returned from the ExerciseDB API.
export interface Exercise {
  id: string;
  name: string;
  bodyPart: string;
  target: string;
  equipment: string;
  gifUrl?: string;
  instructions?: string[];
}

// Represents a single exercise after it has been added to a workout.
// This stores workout values like sets and reps.
export interface WorkoutExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: number;
}

// Represents a workout made in the workout builder.
export interface Workout {
  id: string;
  title: string;
  exercises: WorkoutExercise[];
  createdAt: string;
}

// Represents a completed/logged workout that shows up in the dashboard.
export interface LoggedWorkout {
  id: string;
  workoutId: string;
  title: string;
  dateCompleted: string;
  exercises: WorkoutExercise[];
}

// Stores the filters selected on the exercise search page.
export interface ExerciseFilters {
  selectedBodyPart: string;
  selectedEquipment: string;
  selectedTarget: string;
}

// State shape for the exercise search view.
export interface ExerciseSearchState {
  filters: ExerciseFilters;
  results: Exercise[];
  isLoading: boolean;
  error: string | null;
}

// State shape for the workout builder view.
export interface WorkoutBuilderState {
  currentWorkout: Workout | null;
  selectedExercises: WorkoutExercise[];
}

// State shape for the progress dashboard view.
export interface ProgressState {
  loggedWorkouts: LoggedWorkout[];
}
