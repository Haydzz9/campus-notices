import { useState } from "react";
import { register, login, resendVerification, forgotPassword } from "../api";

export function Register({ onDone, onSwitch }) {
  const [form, setForm] = useState({ idNumber: "", name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError(""); setMessage(""); setBusy(true);
    try {
      await register(form);
      setMessage("Account created. Check your email."); // then open the link in the email to verify
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <h2>Register</h2>
      <p className="hint">Use the ID number and name your school has on its list.</p>
      <label>ID number<input value={form.idNumber} onChange={set("idNumber")} autoComplete="off" /></label>
      <label>Full name<input value={form.name} onChange={set("name")} autoComplete="name" /></label>
      <label>Email<input type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
      <label>Password (8 or more characters)<input type="password" value={form.password} onChange={set("password")} autoComplete="new-password" /></label>
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status" className="ok">{message}</p>}
      <button type="submit" disabled={busy}>{busy ? "Creating..." : "Create account"}</button>
      <p className="hint">Already registered? <button type="button" className="link" onClick={() => onSwitch("login")}>Log in</button></p>
    </form>
  );
}

export function Login({ onLogin, onSwitch }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(""); setInfo(""); setUnverified(false); setBusy(true);
    try {
      onLogin(await login(email, password));
    } catch (err) {
      setError(err.message);
      setUnverified(err.code === "unverified");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    try {
      const data = await resendVerification(email);
      setInfo(data.message);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <h2>Log in</h2>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
      {error && <p role="alert" className="error">{error}</p>}
      {unverified && <button type="button" className="secondary" onClick={resend}>Send the link again</button>}
      {info && <p role="status" className="ok">{info}</p>}
      <button type="submit" disabled={busy}>{busy ? "Logging in..." : "Log in"}</button>
      <p className="hint">
        <button type="button" className="link" onClick={() => onSwitch("forgot")}>Forgot password?</button>{" "}
        <button type="button" className="link" onClick={() => onSwitch("register")}>Register</button>
      </p>
    </form>
  );
}

export function ForgotPassword({ onSwitch }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      setMessage((await forgotPassword(email)).message); // always the server's message, whatever the answer
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit}>
      <h2>Forgot password</h2>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status" className="ok">{message}</p>}
      <button type="submit">Send reset link</button>
      <p className="hint"><button type="button" className="link" onClick={() => onSwitch("login")}>Back to log in</button></p>
    </form>
  );
}
