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
let nextId = notices.length + 1;

function render() {
  const text = search.value.trim().toLowerCase();
  const matches = notices.filter((n) =>
    n.title.toLowerCase().includes(text) && (filter.value === "" || n.category === filter.value)
  );
  list.innerHTML = ""; // clear the old cards first
  matches.forEach((n) => list.appendChild(buildCard(n)));
  status.textContent = matches.length === 0 ? "No notices match." : "";
}

search.addEventListener("input", render);
filter.addEventListener("change", render);

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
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
  document.querySelector("#notices").scrollIntoView();
});

render();
