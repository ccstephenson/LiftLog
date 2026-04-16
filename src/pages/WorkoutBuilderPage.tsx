/**
 * Workout Builder Page
 *
 * This page lets users create a workout by:
 * - entering a workout title
 * - reviewing exercises added from the search page
 * - adjusting sets and reps
 * - removing exercises from the draft
 * - saving the completed workout
 *
 * This page uses:
 * - useWorkoutBuilder → for workout draft state and builder actions
 * - useApp → for saving workouts and logging them to workout history
 *
 * In the current version, saving a workout also logs it to the
 * progress dashboard so the completed workout appears in the user's history.
 *
 * Note:
 * Some structure and state-flow decisions were refined with ChatGPT
 * suggestions, especially around connecting the workout builder to the shared
 * app state as that was an issue I ran into. The final implementation and UI 
 * decisions were reviewed and completed manually.
 */

import { useApp } from "../context/AppContext";
import { useWorkoutBuilder } from "../hooks/useWorkoutBuilder";

export default function WorkoutBuilderPage() {
  const {
    title,
    setTitle,
    exercises,
    removeExercise,
    updateExercise,
    buildWorkout,
    reset,
  } = useWorkoutBuilder();

  const { saveWorkout, logWorkout } = useApp();

  /**
   * Builds and saves the current workout draft.
   *
   * If valid, the workout is:
   * 1. saved as a workout object
   * 2. logged to workout history for the dashboard
   * 3. followed by a reset of the draft state
   */
  const handleSave = () => {
    const workout = buildWorkout();

    if (!workout) {
      alert("Add a title and at least one exercise before saving.");
      return;
    }

    saveWorkout(workout);

    logWorkout({
      id: crypto.randomUUID(),
      workoutId: workout.id,
      title: workout.title,
      dateCompleted: new Date().toISOString(),
      exercises: workout.exercises,
    });

    reset();
    alert("Workout saved");
  };

  return (
    <div className="container py-4">
      {/* Page header */}
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Workout Builder</h1>
        <p className="text-muted mb-0">Build and customize your workout.</p>
      </div>

      {/* Workout title input */}
      <div className="border bg-white p-4 mb-4">
        <label className="form-label fw-semibold">Workout Title</label>
        <input
          type="text"
          className="form-control rounded-0"
          placeholder="Enter workout name..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* Exercise section header */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <h2 className="h5 fw-bold mb-0">Exercises</h2>
        {exercises.length > 0 && (
          <span className="text-muted small">
            {exercises.length} exercise{exercises.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Empty state before any exercises are added */}
      {exercises.length === 0 && (
        <div className="border bg-light p-4 text-muted mb-4">
          No exercises yet. Go to Exercise Search to start adding.
        </div>
      )}

      {/* List of exercises currently in the workout draft */}
      {exercises.length > 0 && (
        <div className="d-grid gap-3 mb-4">
          {exercises.map((ex) => (
            <div
              key={ex.exerciseId}
              className="border bg-white p-3 d-flex justify-content-between align-items-center"
            >
              <div>
                <div className="fw-bold">{ex.name}</div>

                {/* Sets and reps controls */}
                <div className="d-flex gap-3 mt-2">
                  <div>
                    <label className="form-label small mb-1">Sets</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control form-control-sm rounded-0"
                      value={ex.sets}
                      onChange={(e) => {
                        const value = Number(e.target.value);

                        // Only allow valid positive numeric values
                        if (Number.isFinite(value) && value >= 1) {
                          updateExercise(ex.exerciseId, "sets", value);
                        }
                      }}
                    />
                  </div>

                  <div>
                    <label className="form-label small mb-1">Reps</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control form-control-sm rounded-0"
                      value={ex.reps}
                      onChange={(e) => {
                        const value = Number(e.target.value);

                        // Only allow valid positive numeric values
                        if (Number.isFinite(value) && value >= 1) {
                          updateExercise(ex.exerciseId, "reps", value);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Remove exercise from draft */}
              <button
                className="btn btn-outline-dark rounded-0 px-3"
                onClick={() => removeExercise(ex.exerciseId)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Save workout action */}
      <div className="d-flex justify-content-end">
        <button
          className="btn btn-dark rounded-0 px-4"
          onClick={handleSave}
          disabled={exercises.length === 0}
        >
          Save Workout
        </button>
      </div>
    </div>
  );
}
