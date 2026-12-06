import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, unwrap } from "../api/client";
import { BOOK_FIELDS, LOAN } from "../api/config";
import { useAuth } from "../auth/AuthContext";
import BookCover from "../components/BookCover";

// Tanggal lokal format YYYY-MM-DD, ditambah sejumlah hari
function dateAfter(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loanDate, setLoanDate] = useState(dateAfter(0));
  const [dueDate, setDueDate] = useState(dateAfter(7));

  useEffect(() => {
    apiRequest(`/books/${id}`)
      .then((res) => setBook(unwrap(res)))
      .catch((err) => setError(err.message));
  }, [id]);

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    if (!confirm("Hapus buku ini?")) return;
    run(async () => {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/books");
    });
  }

  function borrow(e) {
    e.preventDefault();
    run(async () => {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({ [LOAN.bookId]: Number(id), [LOAN.loanDate]: loanDate, [LOAN.dueDate]: dueDate }),
      });
      navigate("/loans");
    });
  }

  if (!book) return error ? <p className="alert">{error}</p> : <p>Memuat data...</p>;

  return (
    <article className="card space-y-4">
      {error && <p className="alert">{error}</p>}
      <BookCover book={book} className="h-72 w-full max-w-xs" />
      <h1 className="text-2xl font-bold">{book.title}</h1>
      <dl>
        {BOOK_FIELDS.slice(1).map((f) => (
          <div key={f.name} className="flex gap-2">
            <dt className="w-32 text-gray-500">{f.label}</dt>
            <dd>{book[f.name] ?? "-"}</dd>
          </div>
        ))}
      </dl>
      {isLoggedIn ? (
        <>
          <div className="flex gap-2">
            <Link to={`/books/${id}/edit`} className="btn">Ubah</Link>
            <button className="btn btn-red" onClick={remove} disabled={busy}>Hapus</button>
          </div>
          <form onSubmit={borrow} className="flex flex-wrap items-end gap-3 border-t border-gray-200 pt-4">
            <label>Tanggal pinjam<input className="input" type="date" value={loanDate} onChange={(e) => setLoanDate(e.target.value)} /></label>
            <label>Tanggal kembali<input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
            <button className="btn" disabled={busy}>Pinjam Buku</button>
          </form>
        </>
      ) : (
        <p className="text-sm"><Link className="text-blue-700" to="/login">Login</Link> untuk meminjam buku.</p>
      )}
    </article>
  );
}
