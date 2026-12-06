import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, errorText } from "../api/client";
import Message from "../components/Message";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiRequest("/auth/register", { method: "POST", body: form });
      navigate("/login", { state: { message: "Registrasi berhasil, silakan login." } });
    } catch (err) {
      setError(errorText(err)); // 409 email sudah terdaftar, 422 validasi
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1>Daftar</h1>
      <Message>{error}</Message>
      <form onSubmit={handleSubmit} className="box space-y-3">
        <div>
          <label htmlFor="name" className="label">Nama</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} className="input" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password (minimal 8 karakter)</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} className="input" />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full">
          {loading ? "Memproses..." : "Daftar"}
        </button>
      </form>
      <p className="mt-3 text-sm">
        Sudah punya akun? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
