import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverUrl, errorText, today } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loan, setLoan] = useState({ tanggal_pinjam: today(), tanggal_kembali: "" });

  useEffect(() => {
    apiRequest(`/books/${id}`) // tanpa login
      .then(setBook)
      .catch((err) => setError(errorText(err))) // 404 buku tidak ditemukan
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Hapus buku ini?")) return;
    setError("");
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleBorrow(e) {
    e.preventDefault();
    setError("");
    const body = { book_id: book.id, tanggal_pinjam: loan.tanggal_pinjam };
    if (loan.tanggal_kembali) body.tanggal_kembali = loan.tanggal_kembali;
    try {
      await apiRequest("/loans", { method: "POST", body });
      navigate("/loans", { state: { message: "Peminjaman berhasil dibuat." } });
    } catch (err) {
      setError(errorText(err));
    }
  }

  if (loading) return <p>Memuat data...</p>;

  if (!book) {
    return (
      <div>
        <Message>{error || "Buku tidak ditemukan."}</Message>
        <Link to="/">Kembali ke daftar buku</Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm"><Link to="/">&larr; Daftar buku</Link></p>
      <h1>{book.judul}</h1>
      <Message>{error}</Message>

      <div className="box flex gap-6">
        {coverUrl(book) ? (
          <img src={coverUrl(book)} alt={`Sampul ${book.judul}`} className="h-56 w-40 border border-gray-300 object-cover" />
        ) : (
          <div className="flex h-56 w-40 items-center justify-center border border-gray-300 text-sm text-gray-400">
            Tanpa sampul
          </div>
        )}
        <table className="h-fit text-sm">
          <tbody>
            <tr><td className="pr-6 text-gray-600">Penulis</td><td>{book.penulis}</td></tr>
            <tr><td className="pr-6 text-gray-600">Penerbit</td><td>{book.penerbit}</td></tr>
            <tr><td className="pr-6 text-gray-600">Tahun terbit</td><td>{book.tahun_terbit}</td></tr>
            <tr><td className="pr-6 text-gray-600">Stok</td><td>{book.stok}</td></tr>
          </tbody>
        </table>
      </div>

      {token && (
        <div className="mt-3 flex gap-2">
          <Link to={`/books/${id}/edit`} className="btn">Ubah</Link>
          <button onClick={handleDelete} className="btn btn-danger">Hapus</button>
        </div>
      )}

      <h2 className="mt-8">Pinjam buku</h2>
      {token ? (
        <form onSubmit={handleBorrow} className="box flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="tanggal_pinjam" className="label">Tanggal pinjam</label>
            <input
              id="tanggal_pinjam"
              type="date"
              value={loan.tanggal_pinjam}
              onChange={(e) => setLoan({ ...loan, tanggal_pinjam: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="tanggal_kembali" className="label">Tanggal kembali (boleh kosong)</label>
            <input
              id="tanggal_kembali"
              type="date"
              value={loan.tanggal_kembali}
              onChange={(e) => setLoan({ ...loan, tanggal_kembali: e.target.value })}
              className="input"
            />
          </div>
          <button type="submit" className="btn btn-primary">Pinjam</button>
        </form>
      ) : (
        <p className="text-sm">
          <Link to="/login" state={{ from: `/books/${id}` }}>Login</Link> untuk meminjam buku ini.
        </p>
      )}
    </div>
  );
}
