const statusEl = document.querySelector("#status");
const postsEl = document.querySelector("#posts");
const searchEl = document.querySelector("#search");
let allPosts = [];

function render(posts) {
    postsEl.innerHTML = "";
    posts.slice(0, 10).forEach((p) => {
        const card = document.createElement("article");

        const title = document.createElement("h3");
        title.textContent = p.title;

        const body = document.createElement("p");
        body.textContent = p.body;

        card.appendChild(title);
        card.appendChild(body);
        postsEl.appendChild(card);
    });
}

async function loadPosts() {
    statusEl.textContent = "Loading...";
    try {
        const res = await fetch("https://jsonplaceholder.typicode.com/posts");
        if (!res.ok) throw new Error(`Server answered ${res.status}`);
        allPosts = await res.json();
        statusEl.textContent = "";
        render(allPosts);
    } catch (err) {
        console.error(err);
        statusEl.textContent = "Sorry, the posts could not be loaded. Please try again.";
    }
}

searchEl.addEventListener("input", () => {
    const query = searchEl.value.trim().toLowerCase();
    const filtered = allPosts.filter((p) => p.title.toLowerCase().includes(query));
    render(filtered);
});

loadPosts();