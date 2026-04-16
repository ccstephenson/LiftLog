/**
 * Exercise Search Page
 *
 * This page allows users to browse and filter exercises from the ExerciseDB API.
 *
 * It:
 * - displays filter controls (body part, equipment, target muscle)
 * - handles loading and error states for both filters and results
 * - displays filtered exercise results
 * - allows users to add exercises to the workout builder
 *
 * The page relies on:
 * - useExerciseSearch → manages filter state and API interactions
 * - useWorkoutBuilder → handles adding exercises to the workout draft
 *
 * Note:
 * The filter flow was adjusted to use body part as the primary filter because of API
 * result limits. Additional filters are applied locally to keep behavior predictable.
 *
 * Some UI structure and error handling patterns were refined with help from ChatGPT
 * suggestions, but the final layout and logic were implemented manually.
 */

import { useExerciseSearch } from "../hooks/useExerciseSearch";
import { useWorkoutBuilder } from "../hooks/useWorkoutBuilder";

export default function ExerciseSearchPage() {
  const {
    filters,
    updateFilter,
    resetFilters,
    results,
    isLoading,
    error,
    bodyParts,
    equipmentList,
    targetList,
    hasActiveFilter,
    isLoadingFilters,
    filtersError,
    retryLoadFilters,
  } = useExerciseSearch();

  const { addExercise } = useWorkoutBuilder();

  return (
    <div className="container py-4">
      {/* Page header */}
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Find Exercises</h1>
        <p className="text-muted mb-0">
          Filter exercises by body part, equipment, or target muscle.
        </p>
      </div>

      {/* Filter controls */}
      <div className="border bg-white p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="fw-semibold">Filters</div>

          {/* Retry button shown only if filter loading fails */}
          {filtersError && (
            <button
              className="btn btn-outline-dark rounded-0 btn-sm"
              onClick={retryLoadFilters}
              type="button"
            >
              Retry
            </button>
          )}
        </div>

        {/* Filter loading state */}
        {isLoadingFilters && (
          <div className="border bg-light p-3 text-muted mb-3">
            Loading filter options...
          </div>
        )}

        {/* Filter error state */}
        {filtersError && (
          <div className="border border-danger text-danger bg-light p-3 mb-3">
            Failed to load filter options. Please try again.
          </div>
        )}

        <div className="row g-3">
          {/* Body Part (primary filter) */}
          <div className="col-md-4">
            <label className="form-label fw-semibold">Body Part</label>
            <select
              className="form-select rounded-0"
              value={filters.selectedBodyPart}
              onChange={(e) => updateFilter("selectedBodyPart", e.target.value)}
              disabled={isLoadingFilters || !!filtersError}
            >
              <option value="">Select body part</option>
              {bodyParts.map((bp) => (
                <option key={bp} value={bp}>
                  {bp}
                </option>
              ))}
            </select>
          </div>

          {/* Equipment (secondary filter) */}
          <div className="col-md-4">
            <label className="form-label fw-semibold">Equipment</label>
            <select
              className="form-select rounded-0"
              value={filters.selectedEquipment}
              onChange={(e) =>
                updateFilter("selectedEquipment", e.target.value)
              }
              disabled={
                isLoadingFilters || !!filtersError || !filters.selectedBodyPart
              }
            >
              <option value="">
                {filters.selectedBodyPart
                  ? "All equipment"
                  : "Select body part first"}
              </option>
              {equipmentList.map((eq) => (
                <option key={eq} value={eq}>
                  {eq}
                </option>
              ))}
            </select>
          </div>

          {/* Target Muscle (secondary filter) */}
          <div className="col-md-4">
            <label className="form-label fw-semibold">Target Muscle</label>
            <select
              className="form-select rounded-0"
              value={filters.selectedTarget}
              onChange={(e) => updateFilter("selectedTarget", e.target.value)}
              disabled={
                isLoadingFilters || !!filtersError || !filters.selectedBodyPart
              }
            >
              <option value="">
                {filters.selectedBodyPart
                  ? "All target muscles"
                  : "Select body part first"}
              </option>
              {targetList.map((tg) => (
                <option key={tg} value={tg}>
                  {tg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Reset filters */}
        <div className="mt-3">
          <button
            className="btn btn-outline-dark rounded-0 px-4"
            onClick={resetFilters}
            disabled={isLoadingFilters}
            type="button"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Results header */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <h2 className="h5 mb-0 fw-bold">Results</h2>

        {/* Result count */}
        {hasActiveFilter && !isLoading && !error && (
          <span className="text-muted small">{results.length} shown</span>
        )}
      </div>

      {/* Empty state before filtering */}
      {!hasActiveFilter && (
        <div className="border bg-light p-4 text-muted">
          Select a filter to view exercises.
        </div>
      )}

      {/* Loading state */}
      {hasActiveFilter && isLoading && (
        <div className="border bg-light p-4 text-muted">
          Loading exercises...
        </div>
      )}

      {/* Error state */}
      {hasActiveFilter && error && (
        <div className="border border-danger text-danger bg-light p-4">
          {error}
        </div>
      )}

      {/* No results state */}
      {hasActiveFilter && !isLoading && !error && results.length === 0 && (
        <div className="border bg-light p-4 text-muted">
          No exercises found.
        </div>
      )}

      {/* Results list */}
      {hasActiveFilter && !isLoading && !error && results.length > 0 && (
        <div className="d-grid gap-3">
          {results.map((ex) => (
            <div
              key={ex.id}
              className="border bg-white p-3 d-flex justify-content-between align-items-center"
            >
              <div>
                <div className="fw-bold text-dark">{ex.name}</div>
                <div className="text-muted small mt-1">
                  {ex.bodyPart} / {ex.target}
                </div>
              </div>

              <button
                className="btn btn-dark rounded-0 px-3"
                onClick={() => addExercise(ex)}
              >
                Add
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
