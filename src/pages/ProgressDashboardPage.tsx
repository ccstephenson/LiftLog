/**
 * Progress Dashboard Page
 *
 * This page displays a summary of the user's logged workout history.
 *
 * It:
 * - shows total number of workouts logged
 * - calculates and display the most frequently trained exercise
 * - renders the full workout history
 * - allows users to delete logged workouts
 *
 * This page reads from the shared global app state using useApp.
 *
 * Note:
 * Some layout and presentation ideas were refined with ChatGPT suggestions such as
 * the use of useMemo to optimize recalculating exercise
 * counts. The final dashboard structure and rendering logic was implemented manually.
 */

import { useMemo } from "react";
import { useApp } from "../context/AppContext";

export default function ProgressDashboardPage() {
  const { workoutHistory, deleteLog } = useApp();

  /**
   * Total number of logged workouts shown in the dashboard summary.
   */
  const totalWorkouts = workoutHistory.length;

  /**
   * Counts how many times each exercise appears across all logged workouts.
   *
   * useMemo is used here so the count is only recalculated when workout history
   * changes, instead of on every render.
   */
  const exerciseCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    for (const log of workoutHistory) {
      for (const ex of log.exercises) {
        counts[ex.name] = (counts[ex.name] ?? 0) + 1;
      }
    }

    return counts;
  }, [workoutHistory]);

  /**
   * Finds the most frequently logged exercise.
   * If no workouts exist yet, this will be undefined.
   */
  const topExercise = Object.entries(exerciseCounts).sort(
    (a, b) => b[1] - a[1],
  )[0];

  return (
    <div className="container py-4">
      {/* Page header */}
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Progress Dashboard</h1>
        <p className="text-muted mb-0">
          Review your workout history and training activity.
        </p>
      </div>

      {/* Summary cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="border bg-white p-4 h-100">
            <div className="text-muted small mb-2">Total Workouts</div>
            <div className="fs-3 fw-bold">{totalWorkouts}</div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="border bg-white p-4 h-100">
            <div className="text-muted small mb-2">Most Trained</div>
            {topExercise ? (
              <div>
                <div className="fs-5 fw-bold">{topExercise[0]}</div>
                <div className="text-muted small">
                  {topExercise[1]} times logged
                </div>
              </div>
            ) : (
              <div className="text-muted">No data yet</div>
            )}
          </div>
        </div>
      </div>

      {/* History section header */}
      <div className="mb-3">
        <h2 className="h5 fw-bold mb-0">Workout History</h2>
      </div>

      {/* Empty state */}
      {workoutHistory.length === 0 && (
        <div className="border bg-light p-4 text-muted">
          No workouts logged yet.
        </div>
      )}

      {/* Logged workout history */}
      {workoutHistory.length > 0 && (
        <div className="d-grid gap-3">
          {workoutHistory.map((log) => (
            <div key={log.id} className="border bg-white p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <div className="fw-bold">{log.title}</div>
                  <div className="text-muted small">
                    {new Date(log.dateCompleted).toLocaleDateString()}
                  </div>
                </div>

                {/* Delete a logged workout from history */}
                <button
                  className="btn btn-outline-dark rounded-0 px-3"
                  onClick={() => deleteLog(log.id)}
                >
                  Delete
                </button>
              </div>

              <div className="border-top pt-3">
                <div className="text-muted small fw-semibold mb-2">
                  Exercises
                </div>

                {/* List of exercises included in this logged workout */}
                <div className="d-grid gap-2">
                  {log.exercises.map((ex) => (
                    <div
                      key={ex.exerciseId}
                      className="d-flex justify-content-between align-items-center border bg-light px-3 py-2"
                    >
                      <span className="fw-semibold">{ex.name}</span>
                      <span className="text-muted small">
                        {ex.sets} × {ex.reps}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
