import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, toList } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import BookCover from "../components/BookCover";

export default function BooksPage() {
  const { isLoggedIn } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/books")
      .then((res) => setBooks(toList(res)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Daftar Buku</h1>
        {isLoggedIn && <Link to="/books/create" className="btn">+ Tambah Buku</Link>}
      </div>
      {error && <p className="alert">{error}</p>}
      {loading && <p>Memuat data...</p>}
      {!loading && !error && books.length === 0 && <p>Belum ada buku.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <Link key={book.id} to={`/books/${book.id}`} className="card hover:shadow-md">
            <BookCover book={book} className="mb-3 h-48 w-full" />
            <h2 className="font-semibold">{book.title}</h2>
            <p className="text-sm text-gray-500">{book.author}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
