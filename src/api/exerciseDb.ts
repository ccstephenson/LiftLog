import type { Exercise } from "../types";

/**
 * API helper functions for working with the ExerciseDB API.
 *
 * This file keeps all ExerciseDB requests in one place
 *
 * I used this structure to separate data fetching from UI logic, which makes
 * the hooks and page components easier to read and maintain.
 */

const BASE_URL = "https://exercisedb.p.rapidapi.com";

/**
 * Request headers required by RapidAPI.
 *
 * The API key is loaded from .env
 */
const headers = {
  "x-rapidapi-host": "exercisedb.p.rapidapi.com",
  "x-rapidapi-key": import.meta.env.VITE_RAPIDAPI_KEY ?? "",
};

/**
 * Fetch helper used by all API functions in this file.
 */
async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, { headers });

  if (!response.ok) {
    throw new Error(
      `ExerciseDB error: ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<T>;
}

/**
 * Fetches a general list of exercises.
 *
 * Ability to limit and offset for pagination in the future
 */
export async function fetchExercises(
  limit = 0,
  offset = 0,
): Promise<Exercise[]> {
  return apiFetch<Exercise[]>(`/exercises?limit=${limit}&offset=${offset}`);
}

/**
 * Fetches exercises for a selected body part.
 *
 * In this project, body part is used as the main API-level filter.
 *
 * I used ChatGPT while working through the API result
 * limitations since it only returns 10 at a time for free-tier subscription
 */
export async function fetchByBodyPart(
  bodyPart: string,
  limit = 0,
  offset = 0,
): Promise<Exercise[]> {
  return apiFetch<Exercise[]>(
    `/exercises/bodyPart/${encodeURIComponent(bodyPart)}?limit=${limit}&offset=${offset}`,
  );
}

/**
 * Fetches exercises filtered by equipment.
 *
 * This function is kept for possible future development. As the filtering and fetching currently
 * functions, it is not used.
 */
export async function fetchByEquipment(
  equipment: string,
  limit = 0,
  offset = 0,
): Promise<Exercise[]> {
  return apiFetch<Exercise[]>(
    `/exercises/equipment/${encodeURIComponent(equipment)}?limit=${limit}&offset=${offset}`,
  );
}

/**
 * Fetches exercises filtered by target muscle.
 *
 * This function is kept for possible future development. As the filtering and fetching currently
 * functions, it is not used.
 */
export async function fetchByTarget(
  target: string,
  limit = 0,
  offset = 0,
): Promise<Exercise[]> {
  return apiFetch<Exercise[]>(
    `/exercises/target/${encodeURIComponent(target)}?limit=${limit}&offset=${offset}`,
  );
}

/**
 * Fetches single exercise by its ID.
 */
export async function fetchExerciseById(id: string): Promise<Exercise> {
  return apiFetch<Exercise>(`/exercises/exercise/${id}`);
}

/**
 * Fetches list of body parts used to populate the filter dropdown.
 */
export async function fetchBodyParts(): Promise<string[]> {
  return apiFetch<string[]>("/exercises/bodyPartList");
}

/**
 * Fetches list of equipment options used in the filter UI.
 */
export async function fetchEquipmentList(): Promise<string[]> {
  return apiFetch<string[]>("/exercises/equipmentList");
}

/**
 * Fetches list of target muscles used in the filter UI.
 */
export async function fetchTargetList(): Promise<string[]> {
  return apiFetch<string[]>("/exercises/targetList");
}
