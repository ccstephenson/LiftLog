/**
 * Global application state using React Context and useReducer.
 *
 * This file manages shared state across the entire app, including:
 * - saved workout templates
 * - logged workout history (for the dashboard)
 * - the current workout being built (draft state)
 *
 * I used Context + useReducer here so multiple pages (search, builder, dashboard)
 * can access and update the same state without prop drilling.
 *
 * State is also saved to localStorage so data is not lost on refresh.
 *
 * Note:
 * Some parts of this file was completed with help from ChatGPT,
 * especially around sharing workout builder state across pages and localStorage.
 */

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import type {
  LoggedWorkout,
  Workout,
  Exercise,
  WorkoutExercise,
} from "../types";
import { generateId } from "../utils/id";

/**
 * Represents the current workout being built in the builder page.
 */
interface WorkoutDraftState {
  title: string;
  exercises: WorkoutExercise[];
}

/**
 * Global app state shape.
 */
interface AppState {
  savedWorkouts: Workout[];
  workoutHistory: LoggedWorkout[];
  workoutDraft: WorkoutDraftState;
}

const initialState: AppState = {
  savedWorkouts: [],
  workoutHistory: [],
  workoutDraft: {
    title: "",
    exercises: [],
  },
};

/**
 * All possible actions that can update global state.
 */
type Action =
  | { type: "SAVE_WORKOUT"; payload: Workout }
  | { type: "DELETE_WORKOUT"; payload: string }
  | { type: "LOG_WORKOUT"; payload: LoggedWorkout }
  | { type: "DELETE_LOG"; payload: string }
  | { type: "LOAD_FROM_STORAGE"; payload: AppState }
  | { type: "SET_DRAFT_TITLE"; payload: string }
  | { type: "ADD_DRAFT_EXERCISE"; payload: Exercise }
  | { type: "REMOVE_DRAFT_EXERCISE"; payload: string }
  | {
      type: "UPDATE_DRAFT_EXERCISE";
      payload: {
        exerciseId: string;
        field: "sets" | "reps";
        value: number;
      };
    }
  | { type: "RESET_DRAFT" };

/**
 * Reducer function that handles all state updates.
 *
 * This centralizes logic so state updates are predictable and easier to debug.
 */
function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "LOAD_FROM_STORAGE":
      return action.payload;

    case "SAVE_WORKOUT":
      return {
        ...state,
        savedWorkouts: [...state.savedWorkouts, action.payload],
      };

    case "DELETE_WORKOUT":
      return {
        ...state,
        savedWorkouts: state.savedWorkouts.filter(
          (workout) => workout.id !== action.payload,
        ),
      };

    case "LOG_WORKOUT":
      return {
        ...state,
        workoutHistory: [action.payload, ...state.workoutHistory],
      };

    case "DELETE_LOG":
      return {
        ...state,
        workoutHistory: state.workoutHistory.filter(
          (l) => l.id !== action.payload,
        ),
      };

    case "SET_DRAFT_TITLE":
      return {
        ...state,
        workoutDraft: {
          ...state.workoutDraft,
          title: action.payload,
        },
      };

    case "ADD_DRAFT_EXERCISE":
      // Prevent duplicate exercises from being added to the workout
      const alreadyExists = state.workoutDraft.exercises.some(
        (exercise) => exercise.exerciseId === action.payload.id,
      );

      if (alreadyExists) return state;

      return {
        ...state,
        workoutDraft: {
          ...state.workoutDraft,
          exercises: [
            ...state.workoutDraft.exercises,
            {
              exerciseId: action.payload.id,
              name: action.payload.name,
              sets: 3,
              reps: 10,
            },
          ],
        },
      };

    case "REMOVE_DRAFT_EXERCISE":
      return {
        ...state,
        workoutDraft: {
          ...state.workoutDraft,
          exercises: state.workoutDraft.exercises.filter(
            (exercise) => exercise.exerciseId !== action.payload,
          ),
        },
      };

    case "UPDATE_DRAFT_EXERCISE":
      return {
        ...state,
        workoutDraft: {
          ...state.workoutDraft,
          exercises: state.workoutDraft.exercises.map((exercise) =>
            exercise.exerciseId === action.payload.exerciseId
              ? {
                  ...exercise,
                  [action.payload.field]: action.payload.value,
                }
              : exercise,
          ),
        },
      };

    case "RESET_DRAFT":
      return {
        ...state,
        workoutDraft: {
          title: "",
          exercises: [],
        },
      };

    default:
      return state;
  }
}

/**
 * Context definition for accessing global state and actions.
 */
interface AppContextValue extends AppState {
  saveWorkout: (workout: Workout) => void;
  deleteWorkout: (id: string) => void;
  logWorkout: (log: LoggedWorkout) => void;
  deleteLog: (id: string) => void;
  setDraftTitle: (title: string) => void;
  addDraftExercise: (exercise: Exercise) => void;
  removeDraftExercise: (exerciseId: string) => void;
  updateDraftExercise: (
    exerciseId: string,
    field: "sets" | "reps",
    value: number,
  ) => void;
  resetDraft: () => void;
  buildDraftWorkout: () => Workout | null;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = "liftlog_state";

/**
 * Provider component that wraps the app and supplies global state.
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  /**
   * Load saved state from localStorage on initial app load.
   */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        dispatch({
          type: "LOAD_FROM_STORAGE",
          payload: JSON.parse(raw) as AppState,
        });
      }
    } catch {}
  }, []);

  /**
   * Persist state to localStorage whenever it changes.
   */
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value: AppContextValue = {
    ...state,

    saveWorkout: (workout) =>
      dispatch({ type: "SAVE_WORKOUT", payload: workout }),

    deleteWorkout: (id) => dispatch({ type: "DELETE_WORKOUT", payload: id }),

    logWorkout: (log) => dispatch({ type: "LOG_WORKOUT", payload: log }),

    deleteLog: (id) => dispatch({ type: "DELETE_LOG", payload: id }),

    setDraftTitle: (title) =>
      dispatch({ type: "SET_DRAFT_TITLE", payload: title }),

    addDraftExercise: (exercise) =>
      dispatch({ type: "ADD_DRAFT_EXERCISE", payload: exercise }),

    removeDraftExercise: (exerciseId) =>
      dispatch({ type: "REMOVE_DRAFT_EXERCISE", payload: exerciseId }),

    /**
     * Ensures sets/reps stay valid (minimum of 1).
     */
    updateDraftExercise: (exerciseId, field, value) => {
      const safeValue = Number.isFinite(value)
        ? Math.max(1, Math.floor(value))
        : 1;

      dispatch({
        type: "UPDATE_DRAFT_EXERCISE",
        payload: { exerciseId, field, value: safeValue },
      });
    },

    resetDraft: () => dispatch({ type: "RESET_DRAFT" }),

    /**
     * Builds a finalized workout object from the current draft.
     * Returns null if required fields are missing.
     */
    buildDraftWorkout: () => {
      if (
        !state.workoutDraft.title.trim() ||
        state.workoutDraft.exercises.length === 0
      ) {
        return null;
      }

      return {
        id: generateId(),
        title: state.workoutDraft.title.trim(),
        exercises: state.workoutDraft.exercises,
        createdAt: new Date().toISOString(),
      };
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Custom hook for accessing global app state.
 */
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
