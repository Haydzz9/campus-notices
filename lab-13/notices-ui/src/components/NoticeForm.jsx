import { useState } from "react";

export default function NoticeForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault(); // stop the page from reloading
    if (title.trim() === "" || message.trim() === "") {
      setError("Title and message are both required.");
      return;
    }
    setError("");
    onAdd({ title: title.trim(), message: message.trim() });
    setTitle("");
    setMessage("");
  }

  return (
    <form onSubmit={handleSubmit} className="notice-form">
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" aria-label="Title" />
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Message"
        aria-label="Message"
        maxLength={500}
      />
      <small>{message.length} / 500</small>
      {error && <p role="alert" className="error">{error}</p>}
      <button type="submit">Post notice</button>
    </form>
  );
}
