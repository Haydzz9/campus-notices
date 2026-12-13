import { useEffect, useState } from "react";
import { getPendingComments, reviewComment } from "../api";

// Only teachers and the principal see this screen, and the server refuses everyone else.
export default function Moderation({ onReviewed }) {
  const [pending, setPending] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try { setPending(await getPendingComments()); } catch (err) { setError(err.message); }
  };
  useEffect(() => { load(); }, []);

  async function review(id, status) {
    setError("");
    try {
      await reviewComment(id, status);
      await load();
      onReviewed();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="moderation">
      <h2>Comments waiting for approval</h2>
      {error && <p role="alert" className="error">{error}</p>}
      {pending.length === 0 && <p>Nothing to review.</p>}
      {pending.map((c) => (
        <article key={c.id} className="notice">
          <p><b>{c.author}</b>: {c.body}</p>
          <div className="actions">
            <button onClick={() => review(c.id, "approved")}>Approve</button>
            <button className="danger" onClick={() => review(c.id, "rejected")}>Reject</button>
          </div>
        </article>
      ))}
    </section>
  );
}
