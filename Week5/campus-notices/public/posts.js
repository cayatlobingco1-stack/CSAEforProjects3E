document.addEventListener('DOMContentLoaded', () => {
    // ---- Login guard (same rule as the rest of the portal) ----
    if (!sessionStorage.getItem('svhsActiveUser')) {
        window.location.replace('splash.html');
        return;
    }

    // ---- Light / dark mode (shares the saved choice with index.html) ----
    const htmlEl = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');

    function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('svhsTheme', theme);
        if (themeToggle) themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    applyTheme(localStorage.getItem('svhsTheme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            applyTheme(htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
        });
    }

    // ---- Lab 5: fetch posts and show them as cards ----
    const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';
    const PAGE_SIZE = 12;          // cards added each time
    const TIMEOUT_MS = 10000;      // give up after 10 seconds

    const statusBox = document.getElementById('postsStatus');
    const grid = document.getElementById('postsGrid');
    const moreWrap = document.getElementById('postsMoreWrap');
    const moreBtn = document.getElementById('postsMore');

    let allPosts = [];
    let shownCount = 0;

    // Show one message in the status box: "loading", "error" or "empty"
    function showStatus(type, message) {
        statusBox.hidden = false;
        statusBox.className = 'posts-status' + (type === 'error' ? ' is-error' : '');
        statusBox.textContent = '';

        if (type === 'loading') {
            const spinner = document.createElement('div');
            spinner.className = 'posts-spinner';
            statusBox.appendChild(spinner);
        }

        const text = document.createElement('p');
        text.textContent = message;
        text.style.margin = '0';
        statusBox.appendChild(text);

        if (type === 'error') {
            const retry = document.createElement('button');
            retry.type = 'button';
            retry.textContent = 'Try again';
            retry.addEventListener('click', loadPosts);
            statusBox.appendChild(retry);
        }
    }

    function hideStatus() {
        statusBox.hidden = true;
        statusBox.textContent = '';
    }

    // Build one card (textContent keeps the API text from becoming HTML)
    function buildPostCard(post) {
        const card = document.createElement('article');
        card.className = 'post-card';

        const meta = document.createElement('span');
        meta.className = 'post-meta';
        meta.textContent = `Post #${post.id} • User ${post.userId}`;

        const title = document.createElement('h2');
        title.textContent = post.title;

        const body = document.createElement('p');
        body.textContent = post.body;

        card.append(meta, title, body);
        return card;
    }

    function renderMore() {
        const next = allPosts.slice(shownCount, shownCount + PAGE_SIZE);
        next.forEach((post) => grid.appendChild(buildPostCard(post)));
        shownCount += next.length;
        moreWrap.hidden = shownCount >= allPosts.length;
    }

    async function loadPosts() {
        grid.innerHTML = '';
        moreWrap.hidden = true;
        showStatus('loading', 'Loading posts...');

        // AbortController lets us stop a request that takes too long
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

        try {
            const response = await fetch(POSTS_URL, { signal: controller.signal });

            // fetch() only fails on network problems; a 404 or 500 still "succeeds",
            // so we must check response.ok ourselves.
            if (!response.ok) {
                throw new Error(`The server answered with status ${response.status}.`);
            }

            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error('The server sent data in an unexpected format.');
            }

            allPosts = data;
            shownCount = 0;

            if (!allPosts.length) {
                showStatus('empty', 'No posts to show yet.');
                return;
            }

            hideStatus();
            renderMore();
        } catch (err) {
            console.error(err);
            let message;
            if (err.name === 'AbortError') {
                message = 'The request took too long. Please try again.';
            } else if (err.name === 'TypeError') {
                message = 'Could not reach the server. Check your internet connection.';
            } else {
                message = err.message;
            }
            showStatus('error', `Could not load posts. ${message}`);
        } finally {
            clearTimeout(timer);
        }
    }

    moreBtn.addEventListener('click', renderMore);
    loadPosts();
});