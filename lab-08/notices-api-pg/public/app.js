const API = "/api/notices";
const list = document.querySelector("#notice-list");
const status = document.querySelector("#status");
const search = document.querySelector("#search");
const form = document.querySelector("#notice-form");
const formError = document.querySelector("#form-error");
const saveBtn = document.querySelector("#save");
const cancelBtn = document.querySelector("#cancel");
const formTitle = document.querySelector("#form-title");
let editingId = null;

function formatDate(iso) {
  return new Date(iso.length === 10 ? iso + "T00:00:00" : iso).toLocaleDateString("en-PH", { day: "numeric", month: "long", year: "numeric" });
}

// Builds one notice card with createElement. textContent keeps visitors' text from being read as HTML.
function buildCard(n) {
  const card = document.createElement("article");
  card.className = "notice";
  const h3 = document.createElement("h3");
  h3.textContent = n.title;
  const meta = document.createElement("p");
  meta.className = "meta";
  const time = document.createElement("time");
  time.textContent = formatDate(n.createdAt);
  meta.append(time);
  if (n.pinned) {
    const pin = document.createElement("span");
    pin.className = "pin";
    pin.textContent = "Pinned";
    meta.append(" · ", pin);
  }
  const body = document.createElement("p");
  body.textContent = n.message;
  card.append(h3, meta, body);
  return card;
}

// One helper for every request. A non-2xx answer becomes an Error carrying the server's own message.
async function request(url, options) {
  let res;
  try {
    res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  } catch {
    throw new Error("The server could not be reached. Is it running?");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Server answered ${res.status}`);
  return data;
}

async function load() {
  status.textContent = "Loading notices...";
  try {
    const q = search.value.trim();
    const notices = await request(q ? API + "/search?search=" + encodeURIComponent(q) : API); // Lab 8 moved search to /search
    list.innerHTML = "";
    notices.forEach((n) => list.appendChild(withButtons(buildCard(n), n)));
    status.textContent = notices.length === 0 ? "No notices match." : "";
  } catch (err) {
    list.innerHTML = "";
    status.textContent = err.message;
  }
}

function withButtons(card, n) {
  const actions = document.createElement("div");
  actions.className = "actions";
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "secondary";
  edit.textContent = "Edit";
  edit.addEventListener("click", () => startEdit(n));
  const del = document.createElement("button");
  del.type = "button";
  del.className = "danger";
  del.textContent = "Delete";
  del.addEventListener("click", () => remove(n));
  actions.append(edit, del);
  const pin = document.createElement("button");
  pin.type = "button";
  pin.className = "secondary";
  pin.textContent = n.pinned ? "Unpin" : "Pin";
  pin.addEventListener("click", async () => {
    try {
      await request(`${API}/${n.id}`, { method: "PUT", body: JSON.stringify({ title: n.title, message: n.message, pinned: !n.pinned }) });
      load();
    } catch (err) {
      status.textContent = err.message;
    }
  });
  actions.append(pin);
  card.append(actions);
  return card;
}

function startEdit(n) {
  editingId = n.id;
  form.title.value = n.title;
  form.message.value = n.message;
  formTitle.textContent = "Edit notice";
  saveBtn.textContent = "Save changes";
  cancelBtn.hidden = false;
  formError.textContent = "";
  document.querySelector("#submit").scrollIntoView();
}

function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = "Post a notice";
  saveBtn.textContent = "Post notice";
  cancelBtn.hidden = true;
}

async function remove(n) {
  if (!confirm(`Delete "${n.title}"?`)) return;
  try {
    await request(`${API}/${n.id}`, { method: "DELETE" });
    if (editingId === n.id) resetForm();
    load();
  } catch (err) {
    status.textContent = err.message;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";
  const body = JSON.stringify({ title: form.title.value, message: form.message.value });
  try {
    // The server checks the title and message too; its message is shown as it is.
    if (editingId === null) await request(API, { method: "POST", body });
    else await request(`${API}/${editingId}`, { method: "PUT", body });
    resetForm();
    load();
  } catch (err) {
    formError.textContent = err.message;
  }
});

cancelBtn.addEventListener("click", resetForm);
search.addEventListener("input", load);
load();
