import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest, dateOnly, errorText, today } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function Loans() {
  const { user } = useAuth();
  const location = useLocation();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.message || "");

  useEffect(() => {
    if (!user) return;
    apiRequest("/loans")
      // API mengirim semua peminjaman, jadi disaring: hanya milik akun yang login
      .then((data) => setLoans(data.filter((loan) => loan.user_id === user.id)))
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleReturn(loan) {
    setError("");
    setNotice("");
    const body = { status: "Dikembalikan" };
    if (!loan.tanggal_kembali && today() >= dateOnly(loan.tanggal_pinjam)) {
      body.tanggal_kembali = today();
    }
    try {
      const updated = await apiRequest(`/loans/${loan.id}`, { method: "PATCH", body });
      setLoans(loans.map((l) => (l.id === loan.id ? updated : l)));
      setNotice("Status peminjaman diubah menjadi Dikembalikan.");
    } catch (err) {
      setError(errorText(err)); // 403, 404, 422
    }
  }

  async function handleDelete(loan) {
    if (!window.confirm("Hapus peminjaman ini?")) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setLoans(loans.filter((l) => l.id !== loan.id));
      setNotice("Peminjaman dihapus.");
    } catch (err) {
      setError(errorText(err)); // 403, 404
    }
  }

  return (
    <div>
      <h1>Peminjaman Saya</h1>
      <Message type="success">{notice}</Message>
      <Message>{error}</Message>

      {loading ? (
        <p>Memuat data...</p>
      ) : loans.length === 0 ? (
        <p>
          Belum ada peminjaman. Pilih buku di <Link to="/">daftar buku</Link>, lalu klik Pinjam.
        </p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Buku</th>
              <th>Tanggal pinjam</th>
              <th>Tanggal kembali</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id}>
                <td>{loan.id}</td>
                <td>
                  {loan.book ? <Link to={`/books/${loan.book.id}`}>{loan.book.judul}</Link> : `Buku ${loan.book_id}`}
                </td>
                <td>{dateOnly(loan.tanggal_pinjam)}</td>
                <td>{dateOnly(loan.tanggal_kembali) || "-"}</td>
                <td>{loan.status}</td>
                <td className="space-x-2">
                  {loan.status === "Dipinjam" && (
                    <button onClick={() => handleReturn(loan)} className="btn">Dikembalikan</button>
                  )}
                  <button onClick={() => handleDelete(loan)} className="btn btn-danger">Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}