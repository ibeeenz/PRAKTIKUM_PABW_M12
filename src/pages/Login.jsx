import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, errorText } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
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
      const data = await apiRequest("/auth/login", { method: "POST", body: form });
      login(data.access_token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(errorText(err)); // 401 email/password salah, 422 validasi
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1>Login</h1>
      <Message type="success">{location.state?.message}</Message>
      <Message>{error}</Message>
      <form onSubmit={handleSubmit} className="box space-y-3">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} className="input" />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full">
          {loading ? "Memproses..." : "Login"}
        </button>
      </form>
      <p className="mt-3 text-sm">
        Belum punya akun? <Link to="/register">Daftar</Link>
      </p>
    </div>
  );
}
