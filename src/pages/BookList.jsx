import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, coverUrl, errorText } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function BookList() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/books") // tanpa login
      .then(setBooks)
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="!mb-0">Daftar Buku</h1>
        {token && <Link to="/books/new" className="btn btn-primary">Tambah Buku</Link>}
      </div>

      <Message>{error}</Message>

      {loading ? (
        <p>Memuat data...</p>
      ) : books.length === 0 && !error ? (
        <p>Belum ada buku.</p>
      ) : (
        books.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Sampul</th>
                <th>Judul</th>
                <th>Penulis</th>
                <th>Penerbit</th>
                <th>Tahun</th>
                <th>Stok</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id}>
                  <td className="w-20">
                    {coverUrl(book) ? (
                      <img src={coverUrl(book)} alt="" className="h-20 w-14 border border-gray-300 object-cover" />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td><Link to={`/books/${book.id}`}>{book.judul}</Link></td>
                  <td>{book.penulis}</td>
                  <td>{book.penerbit}</td>
                  <td>{book.tahun_terbit}</td>
                  <td>{book.stok}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
    </div>
  );
}
