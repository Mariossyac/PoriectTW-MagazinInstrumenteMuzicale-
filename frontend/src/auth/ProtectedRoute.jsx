// frontend/src/auth/ProtectedRoute.jsx
import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

// Înconjoară rutele private; trimite la /login și reține pagina cerută
export default function ProtectedRoute() {
  const { user, verificare } = useAuth();
  const location = useLocation();
  // Contextul primit de la Layout (funcțiile coșului) trebuie dat mai departe paginilor:
  // un <Outlet /> intermediar nu îl transmite singur
  const contextLayout = useOutletContext();

  if (verificare) {
    return (
      <p className="info" data-testid="loading">
        <span className="loading-spinner" aria-hidden="true"></span>
        Se verifică sesiunea...
      </p>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet context={contextLayout} />;
}
