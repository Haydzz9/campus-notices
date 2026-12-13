import "./App.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import NoticeList from "./components/NoticeList";

// The same sample school that seed.js loads into Supabase in Week 10.
const notices = [
  { id: 1, title: "Library hours extended", message: "Open until 9 PM.", createdAt: "2026-10-12", pinned: false, category: "academic" },
  { id: 2, title: "Foundation Day program", message: "Gym, 8 AM.", createdAt: "2026-10-13", pinned: true, category: "events" },
  { id: 3, title: "Enrollment deadline", message: "Submit forms by Friday.", createdAt: "2026-10-14", pinned: true, category: "urgent" },
  { id: 4, title: "Lost umbrella", message: "Found near Room 102.", createdAt: "2026-10-15", pinned: false, category: null },
];

export default function App() {
  return (
    <>
      <Header />
      <main>
        <NoticeList notices={notices} />
      </main>
      <Footer />
    </>
  );
}
