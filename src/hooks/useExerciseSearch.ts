/**
 * Custom hook for loading exercise filter options and fetching exercise results.
 *
 * This hook manages:
 * - filter state for the search page
 * - loading and error state for both filters and exercise results
 * - API calls for exercise data
 * - local filtering based on equipment and target muscle
 *
 * In the current app design, body part is the primary filter. Once a body part
 * is selected, equipment and target muscle filter the displayed exercises.
 *
 * Note:
 * I edited this filter flow after running into API result limits. ChatGPT
 * helped me think through the issue, but the final structure and
 * filtering logic were reviewed and implemented manually for this project.
 */

import { useCallback, useEffect, useState } from "react";
import type { Exercise, ExerciseFilters } from "../types";
import {
  fetchBodyParts,
  fetchByBodyPart,
  fetchEquipmentList,
  fetchTargetList,
} from "../api/exerciseDb";

const PAGE_SIZE = 10;

/**
 * Default state for the search filters.
 */
const DEFAULT_FILTERS: ExerciseFilters = {
  selectedBodyPart: "",
  selectedEquipment: "",
  selectedTarget: "",
};

export function useExerciseSearch() {
  const [filters, setFilters] = useState<ExerciseFilters>(DEFAULT_FILTERS);
  const [results, setResults] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [equipmentList, setEquipmentList] = useState<string[]>([]);
  const [targetList, setTargetList] = useState<string[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);
  const [filtersError, setFiltersError] = useState<string | null>(null);

  /**
   * The page only shows results once a body part has been selected.
   */
  const hasActiveFilter = !!filters.selectedBodyPart;

  /**
   * Loads the dropdown options used in the filter UI.
   */
  const loadFilterOptions = useCallback(async () => {
    setIsLoadingFilters(true);
    setFiltersError(null);

    try {
      const [bodyPartsData, equipmentData, targetData] = await Promise.all([
        fetchBodyParts(),
        fetchEquipmentList(),
        fetchTargetList(),
      ]);

      setBodyParts(bodyPartsData);
      setEquipmentList(equipmentData);
      setTargetList(targetData);
    } catch (error) {
      setFiltersError(
        error instanceof Error
          ? error.message
          : "Failed to load filter options.",
      );
    } finally {
      setIsLoadingFilters(false);
    }
  }, []);

  /**
   * Load filter dropdown data when the page first mounts.
   */
  useEffect(() => {
    void loadFilterOptions();
  }, [loadFilterOptions]);

  /**
   * Fetches exercise results based on the selected body part.
   *
   * Equipment and target muscle are applied after the API response.
   * This keeps the filter behavior more predictable given the API limitations.
   */
  const fetchResults = useCallback(async () => {
    if (!filters.selectedBodyPart) {
      setResults([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchByBodyPart(
        filters.selectedBodyPart,
        PAGE_SIZE,
        0,
      );

      const filteredResults = data.filter((exercise) => {
        const matchesEquipment = filters.selectedEquipment
          ? exercise.equipment === filters.selectedEquipment
          : true;

        const matchesTarget = filters.selectedTarget
          ? exercise.target === filters.selectedTarget
          : true;

        return matchesEquipment && matchesTarget;
      });

      setResults(filteredResults);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load exercises.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    filters.selectedBodyPart,
    filters.selectedEquipment,
    filters.selectedTarget,
  ]);

  /**
   * Re-fetch exercises whenever the active filter values change.
   */
  useEffect(() => {
    void fetchResults();
  }, [fetchResults]);

  /**
   * Updates a specific filter value.
   *
   * When the body part changes, the dependent filters are reset
   */
  const updateFilter = <K extends keyof ExerciseFilters>(
    key: K,
    value: ExerciseFilters[K],
  ) => {
    setFilters((prev) => {
      if (key === "selectedBodyPart") {
        return {
          ...prev,
          selectedBodyPart: value as string,
          selectedEquipment: "",
          selectedTarget: "",
        };
      }

      return { ...prev, [key]: value };
    });
  };

  /**
   * Resets the search page back to its initial state.
   */
  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setResults([]);
    setError(null);
  };

  return {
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
    retryLoadFilters: loadFilterOptions,
  };
}
