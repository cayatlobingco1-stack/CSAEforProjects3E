document.addEventListener('DOMContentLoaded', () => {
    // 0. KEEP SIDEBAR FLUSH AGAINST THE HEADER AT ALL TIMES
    const siteHeader = document.getElementById('siteHeader');
    const sidebar = document.getElementById('leftSidebar');

    function syncSidebarTop() {
        if (!siteHeader || !sidebar) return;
        const headerRect = siteHeader.getBoundingClientRect();
        const topOffset = Math.max(0, headerRect.bottom);
        sidebar.style.top = `${topOffset}px`;
    }

    syncSidebarTop();
    window.addEventListener('scroll', syncSidebarTop, { passive: true });
    window.addEventListener('resize', syncSidebarTop);

    // 1. SESSION USER & LOG OUT (RETURNS TO SPLASH PAGE)
    const welcomeEl = document.getElementById('welcome');
    const logoutBtn = document.getElementById('logout');
    const accountLink = document.getElementById('headerAccountLink');

    const activeUserRaw = sessionStorage.getItem('svhsActiveUser');
    const activeUser = activeUserRaw ? JSON.parse(activeUserRaw) : null;

    if (!activeUser || !activeUser.name) {
        window.location.replace('splash.html');
        return;
    }

    if (welcomeEl) {
        welcomeEl.textContent = `Welcome, ${activeUser.name}!`;
    }
    if (accountLink) {
        accountLink.textContent = `👤 ${activeUser.name}`;
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('svhsActiveUser');
            window.location.replace('splash.html');
        });
    }

    // 2. POST A NOTICE (TEMP ONLY IN DOM — NOT SAVED TO LOCALSTORAGE)
    const noticeForm = document.getElementById('noticeForm');
    const noticeFeedback = document.getElementById('noticeFeedback');
    const noticesGrid = document.getElementById('noticesGrid');

    if (noticeForm && noticesGrid) {
        noticeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const titleInput = document.getElementById('title');
            const messageInput = document.getElementById('message');

            const title = titleInput.value.trim();
            const message = messageInput.value.trim();
            if (!title || !message) return;

            const article = document.createElement('article');
            article.className = 'notice searchable-item';
            article.setAttribute('data-title', title);

            const heading = document.createElement('h3');
            heading.textContent = title;

            const paragraph = document.createElement('p');
            paragraph.textContent = message;

            article.appendChild(heading);
            article.appendChild(paragraph);
            noticesGrid.prepend(article);

            noticeForm.reset();

            if (noticeFeedback) {
                noticeFeedback.textContent = 'Notice posted.';
                setTimeout(() => {
                    noticeFeedback.textContent = '';
                }, 3000);
            }
        });
    }

    // 3. LIGHT MODE & DARK MODE TOGGLE
    const themeToggle = document.getElementById('themeToggle');
    const htmlEl = document.documentElement;

    function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('svhsTheme', theme);
        if (themeToggle) {
            themeToggle.textContent = theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
        }
    }

    applyTheme(localStorage.getItem('svhsTheme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = htmlEl.getAttribute('data-theme');
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    // 4. HIDE / SHOW SIDEBAR
    const sidebarToggle = document.getElementById('sidebarToggle');
    const pageWrapper = document.getElementById('pageWrapper');

    function setSidebarHidden(hidden) {
        if (!sidebar || !pageWrapper || !sidebarToggle) return;
        sidebar.classList.toggle('hidden', hidden);
        pageWrapper.classList.toggle('sidebar-hidden', hidden);
        sidebarToggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            const isHidden = !sidebar.classList.contains('hidden');
            setSidebarHidden(isHidden);
        });
    }

    // 5. NAVIGATOR SOLO SECTION VIEW (HERO ONLY ON HOME, FOOTER ALWAYS IDENTICAL)
    const navItems = document.querySelectorAll('.nav-item');
    const allPanels = Array.from(document.querySelectorAll('.content-panel'));
    const homeHeroBlock = document.getElementById('homeHeroBlock');

    function selectNavigatorView(target) {
        const isHome = target === 'all';

        navItems.forEach((nav) => {
            nav.classList.toggle('active', nav.getAttribute('data-target') === target);
        });

        if (homeHeroBlock) {
            homeHeroBlock.classList.toggle('hero-hidden', !isHome);
        }

        if (isHome) {
            allPanels.forEach((panel) => panel.classList.remove('solo-hidden'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
            requestAnimationFrame(syncSidebarTop);
            return;
        }

        const chosen = document.getElementById(target);
        allPanels.forEach((panel) => {
            panel.classList.toggle('solo-hidden', panel.id !== target);
        });

        if (chosen) {
            chosen.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        requestAnimationFrame(syncSidebarTop);
    }

    navItems.forEach((item) => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            selectNavigatorView(item.getAttribute('data-target'));
        });
    });

    // 6. PORTAL SEARCH DROPDOWN
    const portalSearch = document.getElementById('portalSearch');
    const searchResults = document.getElementById('searchResults');

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&')
            .replace(/</g, '<')
            .replace(/>/g, '>')
            .replace(/"/g, '"');
    }

    function runSearch(query) {
        const q = query.trim().toLowerCase();
        if (!q) {
            searchResults.hidden = true;
            searchResults.innerHTML = '';
            return;
        }

        const searchableEls = Array.from(document.querySelectorAll('.searchable-item'));
        const matches = searchableEls.filter((el) => el.textContent.toLowerCase().includes(q));
        searchResults.hidden = false;

        if (!matches.length) {
            searchResults.innerHTML = `<div class="search-empty">No results found for "<strong>${escapeHtml(query)}</strong>".</div>`;
            return;
        }

        searchResults.innerHTML = matches.slice(0, 8).map((el) => {
            const title = el.getAttribute('data-title') || el.querySelector('h3, strong, td')?.textContent?.trim() || 'Item';
            const snippet = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 95);
            const parentSection = el.closest('section[id]');
            const secId = parentSection ? parentSection.id : 'notices';
            return `
                <button type="button" class="search-result-item" data-sec="${escapeHtml(secId)}">
                    <strong>${escapeHtml(title)}</strong>
                    <span>${escapeHtml(snippet)}...</span>
                </button>
            `;
        }).join('');

        searchResults.querySelectorAll('.search-result-item').forEach((btn) => {
            btn.addEventListener('click', () => {
                const secId = btn.getAttribute('data-sec');
                searchResults.hidden = true;
                selectNavigatorView(secId);
            });
        });
    }

    if (portalSearch && searchResults) {
        portalSearch.addEventListener('input', (e) => runSearch(e.target.value));
        portalSearch.addEventListener('focus', (e) => {
            if (e.target.value.trim()) runSearch(e.target.value);
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-box') && !e.target.closest('#searchResults')) {
                searchResults.hidden = true;
            }
        });
    }

    // 7. POP-UP PHOTO VIEWER WITH PREV / NEXT
    const galleryImages = Array.from(document.querySelectorAll('.gallery-container .popup-trigger'));
    const photoModal = document.getElementById('photoModal');
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    const closePhotoModalBtn = document.getElementById('closePhotoModal');
    const prevPhotoBtn = document.querySelector('.modal-prev');
    const nextPhotoBtn = document.querySelector('.modal-next');

    let activePhotoIndex = 0;

    function updateModalPhoto(index) {
        if (!galleryImages.length) return;
        activePhotoIndex = (index + galleryImages.length) % galleryImages.length;
        const img = galleryImages[activePhotoIndex];
        const title = img.getAttribute('alt') || 'Photo';
        const desc = img.getAttribute('data-desc') || '';

        modalImg.src = img.getAttribute('src');
        modalImg.alt = title;
        modalCaption.textContent = desc
            ? `${title} — ${desc} (${activePhotoIndex + 1} / ${galleryImages.length})`
            : `${title} (${activePhotoIndex + 1} / ${galleryImages.length})`;
    }

    function openPhotoModal(index) {
        updateModalPhoto(index);
        photoModal.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closePhotoModal() {
        photoModal.hidden = true;
        document.body.style.overflow = '';
    }

    galleryImages.forEach((img, idx) => {
        img.addEventListener('click', () => openPhotoModal(idx));
    });

    if (closePhotoModalBtn) closePhotoModalBtn.addEventListener('click', closePhotoModal);
    document.querySelectorAll('[data-close-photo]').forEach((el) => {
        el.addEventListener('click', closePhotoModal);
    });

    if (prevPhotoBtn) {
        prevPhotoBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            updateModalPhoto(activePhotoIndex - 1);
        });
    }

    if (nextPhotoBtn) {
        nextPhotoBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            updateModalPhoto(activePhotoIndex + 1);
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePhotoModal();
        }
        if (photoModal && !photoModal.hidden) {
            if (e.key === 'ArrowLeft') updateModalPhoto(activePhotoIndex - 1);
            if (e.key === 'ArrowRight') updateModalPhoto(activePhotoIndex + 1);
        }
    });

    // 8. FETCH POSTS FROM PUBLIC API WITH LOADING, ERROR & SEARCH
    const statusEl = document.querySelector('#status');
    const postsEl = document.querySelector('#posts');
    const postSearchEl = document.querySelector('#postSearch');
    const retryPostsBtn = document.querySelector('#retryPostsBtn');
    const API_URL = 'https://jsonplaceholder.typicode.com/posts';
    let allPosts = [];

    function renderPosts(posts) {
        if (!postsEl) return;
        postsEl.innerHTML = '';

        if (!posts.length) {
            postsEl.innerHTML = '<p class="api-empty">No matching posts found.</p>';
            return;
        }

        posts.slice(0, 10).forEach((p) => {
            const card = document.createElement('article');
            card.className = 'notice api-post-card searchable-item';
            card.setAttribute('data-title', p.title);

            const heading = document.createElement('h3');
            heading.textContent = p.title;

            const paragraph = document.createElement('p');
            paragraph.textContent = p.body;

            card.appendChild(heading);
            card.appendChild(paragraph);
            postsEl.appendChild(card);
        });
    }

    async function loadPosts() {
        if (!statusEl || !postsEl) return;
        statusEl.textContent = 'Loading...';
        statusEl.className = 'api-status is-loading';
        if (retryPostsBtn) retryPostsBtn.hidden = true;
        postsEl.innerHTML = '';

        try {
            const res = await fetch(API_URL);
            if (!res.ok) {
                throw new Error(`Server answered ${res.status}`);
            }
            allPosts = await res.json();
            console.log(allPosts.length);
            statusEl.textContent = '';
            statusEl.className = 'api-status';
            renderPosts(allPosts);
        } catch (err) {
            console.error(err);
            statusEl.textContent = 'Sorry, the posts could not be loaded. Please try again.';
            statusEl.className = 'api-status is-error';
            if (retryPostsBtn) retryPostsBtn.hidden = false;
        }
    }

    if (retryPostsBtn) {
        retryPostsBtn.addEventListener('click', loadPosts);
    }

    if (postSearchEl) {
        postSearchEl.addEventListener('input', (e) => {
            const q = e.target.value.trim().toLowerCase();
            const filtered = allPosts.filter((p) => p.title.toLowerCase().includes(q));
            renderPosts(filtered);
        });
    }

    loadPosts();
});