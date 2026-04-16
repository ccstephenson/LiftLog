/**
 * Custom hook for interacting with the workout builder state.
 *
 * Note:
 * ChatGPT was used to help refine the structure, but the final hook design
 * and naming were implemented manually.
 */

import { useApp } from "../context/AppContext";
import type { Exercise, Workout } from "../types";

export function useWorkoutBuilder() {
  const {
    workoutDraft,
    setDraftTitle,
    addDraftExercise,
    removeDraftExercise,
    updateDraftExercise,
    buildDraftWorkout,
    resetDraft,
  } = useApp();

  /**
   * Adds an exercise to the current workout draft.
   */
  const addExercise = (exercise: Exercise) => {
    addDraftExercise(exercise);
  };

  /**
   * Removes an exercise from the current workout draft.
   */
  const removeExercise = (exerciseId: string) => {
    removeDraftExercise(exerciseId);
  };

  /**
   * Updates sets or reps for a specific exercise in the draft.
   */
  const updateExercise = (
    exerciseId: string,
    field: "sets" | "reps",
    value: number,
  ) => {
    updateDraftExercise(exerciseId, field, value);
  };

  /**
   * Builds a workout object from the draft.
   * Returns null if required fields (title or exercises) are missing.
   */
  const buildWorkout = (): Workout | null => {
    return buildDraftWorkout();
  };

  /**
   * Resets the workout draft back to its initial state.
   */
  const reset = () => {
    resetDraft();
  };

  return {
    title: workoutDraft.title,
    setTitle: setDraftTitle,
    exercises: workoutDraft.exercises,
    addExercise,
    removeExercise,
    updateExercise,
    buildWorkout,
    reset,
  };
}
