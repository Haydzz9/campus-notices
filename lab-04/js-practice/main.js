import { notices } from "./notices.js";

// Only logged-in visitors see the notices.
const user = JSON.parse(sessionStorage.getItem("user") || "null");

if (!user) {
  location.href = "splash.html";
} else {
  document.querySelector("#welcome").textContent = `Hello, ${user.name}`;
  document.querySelector("#logout").addEventListener("click", () => {
    sessionStorage.removeItem("user");
    location.href = "splash.html";
  });
}

const list = document.querySelector("#list");

function render(items) {
  list.innerHTML = ""; // clear the old list first
  items.forEach((n) => {
    const li = document.createElement("li");
    li.textContent = `${n.title}: ${n.message}`;
    list.appendChild(li);
  });
}

render(notices);

// Search as you type
const search = document.querySelector("#search");

search.addEventListener("input", () => {
  const text = search.value.toLowerCase();
  const matches = notices.filter((n) => n.title.toLowerCase().includes(text));
  render(matches);
});
