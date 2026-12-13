import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import NoticeForm from "./components/NoticeForm";
import NoticeList from "./components/NoticeList";
import { getNotices, getCategories, createNotice, updateNotice, deleteNotice } from "./api";

export default function App() {
  const [notices, setNotices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const latest = useRef(0);

  const loadNotices = useCallback(() => {
    const requestId = ++latest.current;
    setLoading(true);
    setError(null);
    return getNotices({ search, category })
      .then((data) => { if (requestId === latest.current) setNotices(data); })
      .catch((err) => { if (requestId === latest.current) setError(err.message); })
      .finally(() => { if (requestId === latest.current) setLoading(false); });
  }, [search, category]);

  useEffect(() => { loadNotices(); }, [loadNotices]);
  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);

  async function handleAdd(data) {
    await createNotice(data); // throws if the server answers 400 or 500
    await loadNotices();      // the list comes from the database again, with the real id and createdAt
  }

  async function handleSave(id, data) {
    await updateNotice(id, data);
    await loadNotices();
  }

  async function handleDelete(id) {
    setActionError("");
    try {
      await deleteNotice(id);
      await loadNotices();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <>
      <Header />
      <main>
        <NoticeForm onAdd={handleAdd} />
        <div className="toolbar">
          <input className="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notices" aria-label="Search notices" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <button onClick={loadNotices}>Refresh</button>
        </div>
        {actionError && <p role="alert" className="error">{actionError}</p>}
        {loading && <p role="status">Loading notices...</p>}
        {error && <p role="alert" className="error">Could not load notices: {error}</p>}
        {!loading && !error && (
          <NoticeList notices={notices} categories={categories} onDelete={handleDelete} onSave={handleSave} />
        )}
      </main>
      <Footer />
    </>
  );
}
