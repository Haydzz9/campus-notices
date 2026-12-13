import { useEffect, useState } from "react";
import { getComments, addComment } from "../api";

// Approved comments are public. A signed-in person can add one; a student's waits for review.
export default function Comments({ noticeId, session }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => getComments(noticeId).then(setComments).catch(() => {});
  useEffect(() => { load(); }, [noticeId]);

  async function submit(e) {
    e.preventDefault();
    setError(""); setMessage("");
    if (body.trim() === "") { setError("Write a comment first."); return; }
    try {
      const saved = await addComment(noticeId, body.trim());
      setBody("");
      setMessage(saved.status === "pending" ? "Your comment is waiting for approval." : "Comment posted.");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="comments">
      {comments.length > 0 && <h3>Comments</h3>}
      {comments.map((c) => (
        <p key={c.id} className="comment"><b>{c.author}</b>: {c.body}</p>
      ))}
      {session && (
        <form onSubmit={submit} className="comment-form">
          <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add a comment" aria-label="Add a comment" maxLength={500} />
          <button type="submit">Comment</button>
        </form>
      )}
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status" className="ok">{message}</p>}
    </div>
  );
}
