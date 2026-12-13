// All requests to the server live in this file, so no component calls fetch directly.
const SESSION_KEY = "session";

export const getSession = () => {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
};
export const saveSession = (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session));
export const clearSession = () => localStorage.removeItem(SESSION_KEY);

async function request(path, options = {}) {
  const session = getSession();
  let res;
  try {
    res = await fetch("/api" + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
      },
    });
  } catch {
    throw new Error("The server could not be reached. Please check that it is running and try again.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // a rejected token on a protected route: forget the session so the page shows the login again
    if (res.status === 401 && session && !path.startsWith("/auth/")) {
      clearSession();
      window.dispatchEvent(new Event("session-expired"));
    }
    if (res.status >= 500 && !data.error) throw new Error("The server could not be reached or had a problem. Please try again.");
    const err = new Error(data.error || `Server answered ${res.status}`);
    err.code = data.code; // for example "unverified"
    throw err;
  }
  return data;
}

const post = (path, body) => request(path, { method: "POST", body: JSON.stringify(body) });

// notices and categories
export const getNotices = (params = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null)).toString();
  return request("/notices" + (query ? "?" + query : ""));
};
export const getCategories = () => request("/categories");
export const createNotice = (notice) => post("/notices", notice);
export const updateNotice = (id, notice) => request("/notices/" + id, { method: "PUT", body: JSON.stringify(notice) });
export const deleteNotice = (id) => request("/notices/" + id, { method: "DELETE" });

// accounts
export const register = (data) => post("/auth/register", data);
export const login = (email, password) => post("/auth/login", { email, password });
export const resendVerification = (email) => post("/auth/resend", { email });
export const forgotPassword = (email) => post("/auth/forgot", { email });
export const verifyEmail = (token) => post("/auth/verify", { token });
export const resetPassword = (token, password) => post("/auth/reset", { token, password });

// comments
export const getComments = (noticeId) => request(`/notices/${noticeId}/comments`);
export const addComment = (noticeId, body) => post(`/notices/${noticeId}/comments`, { body });
export const getPendingComments = () => request("/comments/pending");
export const reviewComment = (id, status) => request("/comments/" + id, { method: "PATCH", body: JSON.stringify({ status }) });
