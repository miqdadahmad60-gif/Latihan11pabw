import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest, unwrap } from "../api/client";
import { BOOK_FIELDS, COVER_FIELD } from "../api/config";
import BookCover from "../components/BookCover";

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png"];
const EMPTY = Object.fromEntries(BOOK_FIELDS.map((f) => [f.name, ""]));

export default function BookFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [book, setBook] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(EMPTY);
    setBook(null);
    if (!id) return;
    apiRequest(`/books/${id}`)
      .then((res) => {
        const data = unwrap(res);
        setBook(data);
        setForm(Object.fromEntries(BOOK_FIELDS.map((f) => [f.name, data[f.name] ?? ""])));
      })
      .catch((err) => setError(err.message));
  }, [id]);

  // Membuat pratinjau, lalu membebaskan memorinya saat file berganti
  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function chooseFile(e) {
    const selected = e.target.files[0] || null;
    let message = "";
    if (selected && !ALLOWED.includes(selected.type)) message = "Format sampul harus jpg, jpeg, atau png.";
    else if (selected && selected.size > MAX_SIZE) message = "Ukuran sampul maksimal 2 MB.";
    setError(message);
    setFile(message ? null : selected);
    if (message) e.target.value = "";
  }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = new FormData();
    BOOK_FIELDS.forEach((f) => body.append(f.name, form[f.name]));
    if (file) body.append(COVER_FIELD, file);
    // PHP tidak membaca file dari request PATCH, jadi pakai method spoofing
    if (isEdit) body.append("_method", "PATCH");
    try {
      const data = unwrap(await apiRequest(isEdit ? `/books/${id}` : "/books", { method: "POST", body }));
      const newId = data?.id ?? id;
      navigate(newId ? `/books/${newId}` : "/books");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">{isEdit ? "Ubah Buku" : "Tambah Buku"}</h1>
      {error && <p className="alert">{error}</p>}
      {BOOK_FIELDS.map((f) => (
        <label key={f.name} className="block">
          {f.label}
          <input className="input" type={f.type} value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
        </label>
      ))}
      <label className="block">
        Sampul (jpg, jpeg, png, maks. 2 MB)
        <input className="input" type="file" accept=".jpg,.jpeg,.png" onChange={chooseFile} />
      </label>
      {preview ? (
        <img src={preview} alt="Pratinjau sampul" className="h-48 rounded-lg" />
      ) : (
        book && <BookCover book={book} className="h-48 w-36" />
      )}
      <button className="btn" disabled={saving || (isEdit && !book)}>{saving ? "Menyimpan..." : "Simpan"}</button>
    </form>
  );
}
