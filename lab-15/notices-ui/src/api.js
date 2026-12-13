// All requests to the server live in this file, so no component calls fetch directly.
async function request(path, options) {
  let res;
  try {
    res = await fetch("/api" + path, { headers: { "Content-Type": "application/json" }, ...options });
  } catch {
    // fetch itself failed: the server is off or unreachable
    throw new Error("The server could not be reached. Please check that it is running and try again.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // the dev proxy answers 5xx with no JSON body when the API is down
    if (res.status >= 500 && !data.error) throw new Error("The server could not be reached or had a problem. Please try again.");
    throw new Error(data.error || `Server answered ${res.status}`);
  }
  return data;
}

export const getNotices = (params = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null)).toString();
  return request("/notices" + (query ? "?" + query : ""));
};
export const getCategories = () => request("/categories");
export const createNotice = (notice) => request("/notices", { method: "POST", body: JSON.stringify(notice) });
export const updateNotice = (id, notice) => request("/notices/" + id, { method: "PUT", body: JSON.stringify(notice) });
export const deleteNotice = (id) => request("/notices/" + id, { method: "DELETE" });
