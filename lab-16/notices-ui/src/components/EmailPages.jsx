import { useEffect, useRef, useState } from "react";
import { verifyEmail, resetPassword } from "../api";

const tokenFromUrl = () => new URLSearchParams(window.location.search).get("token");

// opens at /verify?token=...
export function VerifyEmail() {
  const [message, setMessage] = useState("Checking your link...");
  const [failed, setFailed] = useState(false);
  const sent = useRef(false); // a link works once, and React's dev mode runs effects twice, so send only one request

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    verifyEmail(tokenFromUrl())
      .then((data) => setMessage(data.message))
      .catch((err) => { setMessage(err.message); setFailed(true); });
  }, []);

  return <p role="status" className={failed ? "error" : "ok"}>{message}</p>;
}

// opens at /reset?token=...
export function ResetPassword() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      setMessage((await resetPassword(tokenFromUrl(), password)).message);
      setPassword("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <h2>Choose a new password</h2>
      <label>New password (8 or more characters)<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></label>
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status" className="ok">{message}</p>}
      <button type="submit">Change password</button>
    </form>
  );
}
