import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, toList } from "../api/client";
import { LOAN } from "../api/config";
import { useAuth } from "../auth/AuthContext";

export default function LoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      setLoans(toList(await apiRequest("/loans")));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function act(path, options) {
    setError("");
    try {
      await apiRequest(path, options);
      await load();
    } catch (err) {
      setError(err.message); // contoh: pesan 403 dari Laravel
    }
  }

  const markReturned = (id) =>
    act(`/loans/${id}`, { method: "PATCH", body: JSON.stringify({ [LOAN.status]: LOAN.returned }) });

  const remove = (id) => {
    if (confirm("Hapus peminjaman ini?")) act(`/loans/${id}`, { method: "DELETE" });
  };

  // Hanya tampilkan peminjaman milik pengguna yang login
  const mine = loans.filter((l) => !user || l.user_id == null || Number(l.user_id) === Number(user.id));

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Peminjaman Saya</h1>
      {error && <p className="alert">{error}</p>}
      {loading && <p>Memuat data...</p>}
      {!loading && mine.length === 0 && <p>Belum ada peminjaman.</p>}
      <div className="space-y-3">
        {mine.map((loan) => (
          <div key={loan.id} className="card flex flex-wrap items-center gap-3">
            <div className="mr-auto">
              <Link to={`/loans/${loan.id}`} className="font-semibold text-blue-700">
                {loan.book?.title ?? `Buku #${loan[LOAN.bookId]}`}
              </Link>
              <p className="text-sm text-gray-500">
                Pinjam: {String(loan[LOAN.loanDate] ?? "-").slice(0, 10)} · Kembali: {String(loan[LOAN.dueDate] ?? "-").slice(0, 10)}
              </p>
              <p className="text-sm">Status: <b>{loan[LOAN.status]}</b></p>
            </div>
            {loan[LOAN.status] !== LOAN.returned && (
              <button className="btn" onClick={() => markReturned(loan.id)}>Kembalikan</button>
            )}
            <button className="btn btn-red" onClick={() => remove(loan.id)}>Hapus</button>
          </div>
        ))}
      </div>
    </>
  );
}
