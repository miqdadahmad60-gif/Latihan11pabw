import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, unwrap } from "../api/client";
import { LOAN } from "../api/config";

// Tombol tetap tampil agar penolakan 403 dari Laravel bisa diuji
export default function LoanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/loans/${id}`)
      .then((res) => setLoan(unwrap(res)))
      .catch((err) => setError(err.message));
  }, [id]);

  async function act(options) {
    setError("");
    try {
      await apiRequest(`/loans/${id}`, options);
      navigate("/loans");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card space-y-3">
      <h1 className="text-2xl font-bold">Peminjaman #{id}</h1>
      {error && <p className="alert">{error}</p>}
      {loan && (
        <>
          <p>Buku: {loan.book?.title ?? `#${loan[LOAN.bookId]}`}</p>
          <p>Status: <b>{loan[LOAN.status]}</b></p>
          <div className="flex gap-2">
            <button className="btn" onClick={() => act({ method: "PATCH", body: JSON.stringify({ [LOAN.status]: LOAN.returned }) })}>Kembalikan</button>
            <button className="btn btn-red" onClick={() => confirm("Hapus peminjaman ini?") && act({ method: "DELETE" })}>Hapus</button>
          </div>
        </>
      )}
      <Link to="/loans" className="text-blue-700">Kembali ke daftar</Link>
    </div>
  );
}
