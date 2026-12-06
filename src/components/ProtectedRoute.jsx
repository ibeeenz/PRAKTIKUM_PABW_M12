import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { token, checking } = useAuth();
  const location = useLocation();

  if (checking) return <p>Memeriksa sesi login...</p>;
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return <Outlet />;
}
