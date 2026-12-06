import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await apiRequest("/auth/login", { method: "POST", body: JSON.stringify(form) });
      const token = res.access_token ?? res.token ?? res.data?.access_token ?? res.data?.token;
      if (!token) throw new Error("Token tidak ditemukan pada respons login.");
      login(token, res.data?.user ?? res.user ?? null);
      navigate(state?.from || "/books", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Login</h1>
      {state?.message && <p className="text-sm text-green-700">{state.message}</p>}
      {error && <p className="alert">{error}</p>}
      <label className="block">Email<input className="input" type="email" name="email" value={form.email} onChange={change} /></label>
      <label className="block">Password<input className="input" type="password" name="password" value={form.password} onChange={change} /></label>
      <button className="btn w-full" disabled={saving}>{saving ? "Memproses..." : "Login"}</button>
      <p className="text-sm">Belum punya akun? <Link className="text-blue-700" to="/register">Daftar</Link></p>
    </form>
  );
}
