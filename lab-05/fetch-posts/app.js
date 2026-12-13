const API_URL = "https://jsonplaceholder.typicode.com/posts";
const statusEl = document.querySelector("#status");
const postsEl = document.querySelector("#posts");
const searchEl = document.querySelector("#search");
let allPosts = [];

function render(posts) {
  postsEl.innerHTML = "";
  posts.slice(0, 10).forEach((p) => {
    const card = document.createElement("article");
    const h3 = document.createElement("h3");
    const body = document.createElement("p");
    h3.textContent = p.title;
    body.textContent = p.body;
    card.append(h3, body);
    postsEl.appendChild(card);
  });
}

async function loadPosts() {
  statusEl.textContent = "Loading...";
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Server answered ${res.status}`);
    allPosts = await res.json();
    statusEl.textContent = "";
    render(allPosts);
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Sorry, the posts could not be loaded. Please try again.";
  }
}

// Challenge: filter the posts by title as the user types
searchEl.addEventListener("input", () => {
  const text = searchEl.value.toLowerCase();
  render(allPosts.filter((p) => p.title.toLowerCase().includes(text)));
});

loadPosts();
