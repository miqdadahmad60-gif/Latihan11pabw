import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p>Halaman tidak ditemukan.</p>
      <Link to="/books" className="btn mt-4">Kembali</Link>
    </div>
  );
}
