import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { isLoggedIn, user, logout, authError } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      alert(err.message);
    }
    navigate("/books");
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 p-4">
        <Link to="/books" className="mr-auto text-xl font-bold text-blue-700">SiPustaka</Link>
        <Link to="/books">Buku</Link>
        {isLoggedIn ? (
          <>
            <Link to="/loans">Peminjaman Saya</Link>
            <span className="text-sm text-gray-500">{user?.name}</span>
            <button className="btn btn-red" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn">Daftar</Link>
          </>
        )}
      </nav>
      {authError && <p className="alert mx-auto max-w-5xl">{authError}</p>}
    </header>
  );
}
