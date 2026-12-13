import { useState } from "react";
import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import NoticeForm from "./components/NoticeForm";
import NoticeList from "./components/NoticeList";

const initialNotices = [
  { id: 1, title: "Library hours extended", message: "Open until 9 PM.", createdAt: "2026-10-12", pinned: false, category: "academic" },
  { id: 2, title: "Foundation Day program", message: "Gym, 8 AM.", createdAt: "2026-10-13", pinned: true, category: "events" },
  { id: 3, title: "Enrollment deadline", message: "Submit forms by Friday.", createdAt: "2026-10-14", pinned: true, category: "urgent" },
  { id: 4, title: "Lost umbrella", message: "Found near Room 102.", createdAt: "2026-10-15", pinned: false, category: null },
];

export default function App() {
  const [notices, setNotices] = useState(initialNotices);
  const [search, setSearch] = useState("");

  function handleAdd({ title, message }) {
    const notice = {
      id: Date.now(), // temporary id; the server gives the real one in Week 15
      title,
      message,
      createdAt: new Date().toISOString(),
      pinned: false,
      category: null, // the form has no category menu yet; Week 15 adds one
    };
    setNotices([notice, ...notices]); // a NEW array, newest first
  }

  function handleDelete(id) {
    setNotices(notices.filter((n) => n.id !== id));
  }

  // derived data: computed on every render, never stored in state
  const visible = notices.filter((n) => n.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <Header />
      <main>
        <NoticeForm onAdd={handleAdd} />
        <input
          className="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notices"
          aria-label="Search notices"
        />
        <NoticeList notices={visible} onDelete={handleDelete} />
      </main>
      <Footer />
    </>
  );
}
