import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import NoticeList from "./components/NoticeList";

export default function App() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const latest = useRef(0); // numbers each request so a slow, old answer cannot overwrite a newer one

  const loadNotices = useCallback(() => {
    const requestId = ++latest.current;
    setLoading(true);
    setError(null);
    return fetch("/api/notices?search=" + encodeURIComponent(search))
      .then((res) => {
        // fetch does not throw on 404 or 500, so check res.ok ourselves
        if (!res.ok) throw new Error(`Server answered ${res.status}`);
        return res.json();
      })
      .then((data) => { if (requestId === latest.current) setNotices(data); })
      .catch((err) => { if (requestId === latest.current) setError(err.message); })
      .finally(() => { if (requestId === latest.current) setLoading(false); });
  }, [search]);

  // runs once after the first render, and again whenever the search text changes
  useEffect(() => { loadNotices(); }, [loadNotices]);

  return (
    <>
      <Header />
      <main>
        <div className="toolbar">
          <input
            className="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notices"
            aria-label="Search notices"
          />
          <button onClick={loadNotices}>Refresh</button>
        </div>
        {loading && <p role="status">Loading notices...</p>}
        {error && <p role="alert" className="error">Could not load notices: {error}</p>}
        {!loading && !error && <NoticeList notices={notices} />}
      </main>
      <Footer />
    </>
  );
}
