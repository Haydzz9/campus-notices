import { useState, useEffect, useCallback, useRef } from "react";
import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import NoticeForm from "./components/NoticeForm";
import NoticeList from "./components/NoticeList";
import Moderation from "./components/Moderation";
import { Register, Login, ForgotPassword } from "./components/AuthForms";
import { VerifyEmail, ResetPassword } from "./components/EmailPages";
import { getNotices, getCategories, createNotice, updateNotice, deleteNotice, getSession, saveSession, clearSession } from "./api";

export default function App() {
  // the two emailed links open their own small pages
  const path = window.location.pathname;
  if (path === "/verify" || path === "/reset") {
    return (
      <>
        <Header />
        <main>
          {path === "/verify" ? <VerifyEmail /> : <ResetPassword />}
          <p><a href="/">Go to the notices board</a></p>
        </main>
        <Footer />
      </>
    );
  }
  return <Board />;
}

function Board() {
  const [session, setSession] = useState(getSession); // stays logged in after a refresh
  const [view, setView] = useState("notices"); // notices | login | register | forgot
  const [notices, setNotices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [commentsVersion, setCommentsVersion] = useState(0);
  const latest = useRef(0);

  const role = session && session.user.role;
  const isStaff = role === "teacher" || role === "principal";
  const isPrincipal = role === "principal";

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

  // api.js fires this when the server answers 401 to a request that carried a token
  useEffect(() => {
    const onExpired = () => setSession(null);
    window.addEventListener("session-expired", onExpired);
    return () => window.removeEventListener("session-expired", onExpired);
  }, []);

  function handleLogin({ token, user }) {
    const s = { token, user };
    saveSession(s);
    setSession(s);
    setView("notices");
  }

  function handleLogout() {
    clearSession();
    setSession(null);
  }

  async function handleAdd(data) { await createNotice(data); await loadNotices(); }
  async function handleSave(id, data) { await updateNotice(id, data); await loadNotices(); }
  async function handleDelete(id) {
    setActionError("");
    try { await deleteNotice(id); await loadNotices(); } catch (err) { setActionError(err.message); }
  }

  return (
    <>
      <Header />
      <main>
        <div className="sessionbar">
          {session ? (
            <>
              <span>Signed in as <b>{session.user.name}</b> ({session.user.role})</span>
              <button className="secondary" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <span>Reading as a guest</span>
              <span>
                <button className="secondary" onClick={() => setView("login")}>Log in</button>{" "}
                <button className="secondary" onClick={() => setView("register")}>Register</button>
              </span>
            </>
          )}
        </div>

        {!session && view === "login" && <Login onLogin={handleLogin} onSwitch={setView} />}
        {!session && view === "register" && <Register onSwitch={setView} />}
        {!session && view === "forgot" && <ForgotPassword onSwitch={setView} />}

        {isStaff && <NoticeForm onAdd={handleAdd} />}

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
          <NoticeList
            notices={notices}
            categories={categories}
            onDelete={handleDelete}
            onSave={handleSave}
            canEdit={isStaff}
            canDelete={isPrincipal}
            session={session}
            commentsVersion={commentsVersion}
          />
        )}

        {isStaff && <Moderation onReviewed={() => setCommentsVersion((v) => v + 1)} />}
      </main>
      <Footer />
    </>
  );
}
