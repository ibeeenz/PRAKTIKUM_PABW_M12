import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="border-b border-gray-300 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-5">
          <Link to="/" className="text-lg font-semibold text-gray-900 no-underline">
            SiPustaka
          </Link>
          <NavLink to="/" end>Buku</NavLink>
          {token && <NavLink to="/loans">Peminjaman Saya</NavLink>}
        </div>
        <div className="flex items-center gap-3 text-sm">
          {token ? (
            <>
              {user && <span>{user.name}</span>}
              <button onClick={handleLogout} className="btn">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Daftar</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
