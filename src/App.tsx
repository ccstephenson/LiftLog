import "./App.css";
import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import ExerciseSearchPage from "./pages/ExerciseSearchPage";
import ProgressDashboardPage from "./pages/ProgressDashboardPage";
import WorkoutBuilderPage from "./pages/WorkoutBuilderPage";

function Nav() {
  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    `btn rounded-0 px-3 ${isActive ? "btn-dark" : "btn-outline-dark"}`;

  return (
    <nav className="border-bottom bg-white">
      <div className="container d-flex justify-content-between align-items-center py-3">
        <div className="fw-bold fs-5">LiftLog</div>

        <div className="d-flex gap-2">
          <NavLink to="/progress" className={getLinkClass}>
            Progress
          </NavLink>
          <NavLink to="/" className={getLinkClass}>
            Search Exercises
          </NavLink>
          <NavLink to="/builder" className={getLinkClass}>
            Workout Builder
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="bg-light min-vh-100">
          <Nav />
          <main className="py-4">
            <Routes>
              <Route path="/progress" element={<ProgressDashboardPage />} />
              <Route path="/" element={<ExerciseSearchPage />} />
              <Route path="/builder" element={<WorkoutBuilderPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
