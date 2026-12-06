import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        // password_confirmation dipakai jika Laravel memakai rule "confirmed"
        body: JSON.stringify({ ...form, password_confirmation: form.password }),
      });
      navigate("/login", { state: { message: "Registrasi berhasil. Silakan login." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Registrasi</h1>
      {error && <p className="alert">{error}</p>}
      <label className="block">Nama<input className="input" name="name" value={form.name} onChange={change} /></label>
      <label className="block">Email<input className="input" type="email" name="email" value={form.email} onChange={change} /></label>
      <label className="block">Password<input className="input" type="password" name="password" value={form.password} onChange={change} /></label>
      <button className="btn w-full" disabled={saving}>{saving ? "Memproses..." : "Daftar"}</button>
      <p className="text-sm">Sudah punya akun? <Link className="text-blue-700" to="/login">Login</Link></p>
    </form>
  );
}
