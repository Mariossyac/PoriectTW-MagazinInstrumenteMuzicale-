// frontend/src/App.jsx
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import InstrumentePage from "./pages/InstrumentePage.jsx";
import InstrumentDetaliuPage from "./pages/InstrumentDetaliuPage.jsx";
import DesprePage from "./pages/DesprePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

// Harta rutelor. Layout înconjoară fiecare pagină.
// Ruta de detaliu folosește resursa din tw.json: /instrumente/:id
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Publice */}
        <Route path="/despre" element={<DesprePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Private: doar pentru utilizatori autentificați */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<InstrumentePage />} />
          <Route path="/instrumente/:id" element={<InstrumentDetaliuPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
