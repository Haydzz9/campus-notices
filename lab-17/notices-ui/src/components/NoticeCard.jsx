import { useState } from "react";
import Comments from "./Comments";

// Track C extensions: Delete and Edit buttons on every card.
export default function NoticeCard({ id, title, message, createdAt, pinned, category, category_id, categories, onDelete, onSave, canEdit, canDelete, session }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title, message, category_id: category_id ?? "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (draft.title.trim() === "" || draft.message.trim() === "") { setError("Title and message are both required."); return; }
    setSaving(true);
    setError("");
    try {
      await onSave(id, { title: draft.title.trim(), message: draft.message.trim(), category_id: draft.category_id || null });
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function cancel() {
    setDraft({ title, message, category_id: category_id ?? "" }); // restore the original values
    setError("");
    setEditing(false);
  }

  if (editing) {
    return (
      <article className="notice">
        <form onSubmit={save} className="edit-form">
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} aria-label="Edit title" />
          <textarea value={draft.message} onChange={(e) => setDraft({ ...draft, message: e.target.value })} aria-label="Edit message" maxLength={500} />
          <select value={draft.category_id} onChange={(e) => setDraft({ ...draft, category_id: e.target.value })} aria-label="Edit category">
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {error && <p role="alert" className="error">{error}</p>}
          <div className="actions">
            <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            <button type="button" className="secondary" onClick={cancel}>Cancel</button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className="notice">
      <h2>{pinned && "📌 "}{title}</h2>
      {category && <span className={"label " + category}>{category}</span>}
      <p>{message}</p>
      <small>{new Date(createdAt).toLocaleString()}</small>
      {(canEdit || canDelete) && (
        <div className="actions">
          {canEdit && <button className="secondary" onClick={() => setEditing(true)}>Edit</button>}
          {canDelete && <button className="danger" onClick={() => onDelete(id)}>Delete</button>}
        </div>
      )}
      <Comments noticeId={id} session={session} />
    </article>
  );
}
