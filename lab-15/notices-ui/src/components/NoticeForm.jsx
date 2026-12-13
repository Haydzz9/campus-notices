import { useEffect, useState } from "react";
import { getCategories } from "../api";

export default function NoticeForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (title.trim() === "" || message.trim() === "") { setError("Title and message are both required."); return; }
    setError("");
    setSaving(true);
    try {
      await onAdd({ title: title.trim(), message: message.trim(), category_id: categoryId || null });
      setTitle(""); setMessage(""); setCategoryId("");
    } catch (err) {
      setError(err.message); // the server's own message, for example "Title must be 100 characters or fewer."
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="notice-form">
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" aria-label="Title" />
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message" aria-label="Message" maxLength={500} />
      <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Category">
        <option value="">No category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit" disabled={saving}>{saving ? "Posting..." : "Post notice"}</button>
    </form>
  );
}
