// Show who is logged in. The login page saves the user in sessionStorage.
const user = JSON.parse(sessionStorage.getItem("user") || "null");
const sessionEl = document.querySelector("#session");
if (user) {
  sessionEl.innerHTML = "";
  const hello = document.createElement("span");
  hello.textContent = "Hello, " + user.name;
  const out = document.createElement("button");
  out.type = "button";
  out.textContent = "Log out";
  out.addEventListener("click", () => {
    sessionStorage.removeItem("user");
    location.reload();
  });
  sessionEl.append(hello, out);
} else {
  sessionEl.innerHTML = '<a href="login.html">Log in</a> <a href="register.html">Register</a>';
}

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
  time.textContent = formatDate(n.date);
  meta.append(time);
  if (n.category) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = n.category[0].toUpperCase() + n.category.slice(1);
    meta.append(" · ", tag);
  }
  const body = document.createElement("p");
  body.textContent = n.message;
  card.append(h3, meta, body);
  return card;
}

const list = document.querySelector("#notice-list");
const status = document.querySelector("#status");
const search = document.querySelector("#search");
const filter = document.querySelector("#filter");
const form = document.querySelector("#notice-form");
const formError = document.querySelector("#form-error");
let notices = [];
let nextId = 1;

function render() {
  const text = search.value.trim().toLowerCase();
  const matches = notices.filter((n) =>
    n.title.toLowerCase().includes(text) && (filter.value === "" || n.category === filter.value)
  );
  list.innerHTML = "";
  matches.forEach((n) => list.appendChild(buildCard(n)));
  status.textContent = matches.length === 0 ? "No notices match." : "";
}

// Lab 5: the notices now arrive with fetch, as they will from a real server later.
async function loadNotices() {
  status.textContent = "Loading notices...";
  try {
    const res = await fetch("notices.json");
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    notices = await res.json();
    nextId = Math.max(0, ...notices.map((n) => n.id)) + 1;
    render();
  } catch (err) {
    console.error(err);
    status.textContent = "Sorry, the notices could not be loaded. Please try again.";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Try again";
    retry.addEventListener("click", loadNotices);
    status.append(" ", retry);
  }
}

search.addEventListener("input", render);
filter.addEventListener("change", render);

// A new notice is added to the page only. It is gone after a refresh, because nothing saves it
// yet. Lab 6 fixes that with an API.
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = form.title.value.trim();
  const message = form.message.value.trim();
  if (title === "" || message === "") {
    formError.textContent = "Both the title and the message are needed.";
    return;
  }
  formError.textContent = "";
  notices.unshift({ id: nextId++, title, category: form.category.value, date: form.date.value || new Date().toISOString().slice(0, 10), message });
  form.reset();
  render();
});

loadNotices();
