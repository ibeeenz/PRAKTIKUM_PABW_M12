import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverUrl, errorText } from "../api/client";
import Message from "../components/Message";

const empty = { judul: "", penulis: "", penerbit: "", tahun_terbit: "", stok: "" };

export default function BookForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentCover, setCurrentCover] = useState(null);
  const [removeCover, setRemoveCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Mode ubah: isi form dengan data buku
  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/books/${id}`)
      .then((book) => {
        setForm({
          judul: book.judul,
          penulis: book.penulis,
          penerbit: book.penerbit,
          tahun_terbit: book.tahun_terbit,
          stok: book.stok,
        });
        setCurrentCover(coverUrl(book));
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  // Pratinjau sampul yang baru dipilih (hanya untuk file gambar)
  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    // File tidak bisa dikirim sebagai JSON, jadi memakai FormData
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (file) data.append("cover", file);

    if (isEdit) {
      // PHP hanya membaca file pada request POST, jadi dikirim POST + _method=PATCH
      data.append("_method", "PATCH");
      if (removeCover && !file) data.append("remove_cover", "1");
    }

    try {
      const book = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: data,
      });
      navigate(`/books/${book.id}`);
    } catch (err) {
      setError(errorText(err)); // 422 validasi / ukuran / format file
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Memuat data...</p>;

  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-3 text-sm">
        <Link to={isEdit ? `/books/${id}` : "/"}>&larr; Batal</Link>
      </p>
      <h1>{isEdit ? "Ubah Buku" : "Tambah Buku"}</h1>
      <Message>{error}</Message>

      <form onSubmit={handleSubmit} className="box space-y-3">
        <div>
          <label htmlFor="judul" className="label">Judul</label>
          <input id="judul" name="judul" value={form.judul} onChange={handleChange} className="input" />
        </div>
        <div>
          <label htmlFor="penulis" className="label">Penulis</label>
          <input id="penulis" name="penulis" value={form.penulis} onChange={handleChange} className="input" />
        </div>
        <div>
          <label htmlFor="penerbit" className="label">Penerbit</label>
          <input id="penerbit" name="penerbit" value={form.penerbit} onChange={handleChange} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="tahun_terbit" className="label">Tahun terbit</label>
            <input id="tahun_terbit" name="tahun_terbit" value={form.tahun_terbit} onChange={handleChange} className="input" />
          </div>
          <div>
            <label htmlFor="stok" className="label">Stok</label>
            <input id="stok" name="stok" value={form.stok} onChange={handleChange} className="input" />
          </div>
        </div>

        <div>
          <label htmlFor="cover" className="label">Sampul (jpg, jpeg, png, maksimal 2 MB, boleh kosong)</label>
          <input id="cover" type="file" onChange={(e) => setFile(e.target.files[0] || null)} className="input" />

          {preview && (
            <div className="mt-2">
              <p className="mb-1 text-xs text-gray-600">Pratinjau:</p>
              <img src={preview} alt="Pratinjau sampul" className="h-48 border border-gray-300 object-cover" />
            </div>
          )}

          {!preview && currentCover && !removeCover && (
            <div className="mt-2">
              <p className="mb-1 text-xs text-gray-600">Sampul saat ini:</p>
              <img src={currentCover} alt="Sampul saat ini" className="h-48 border border-gray-300 object-cover" />
            </div>
          )}

          {isEdit && currentCover && !file && (
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={removeCover} onChange={(e) => setRemoveCover(e.target.checked)} />
              Hapus sampul saat ini
            </label>
          )}
        </div>

        <button type="submit" disabled={saving} className="btn btn-primary w-full">
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </form>
    </div>
  );
}
