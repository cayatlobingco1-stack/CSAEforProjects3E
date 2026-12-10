document.addEventListener('DOMContentLoaded', () => {
    // 0. THEME INITIALIZATION
    const htmlEl = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');

    function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('svhsTheme', theme);
        if (themeToggle) {
            themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
            themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        }
    }

    applyTheme(localStorage.getItem('svhsTheme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            applyTheme(htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
        });
    }

    // 1. UNIFIED AUTH & PORTAL VIEW SWITCHER
    const authShell = document.getElementById('authShell');
    const portalShell = document.getElementById('portalShell');
    const splashView = document.getElementById('splashView');
    const loginView = document.getElementById('loginView');
    const registerView = document.getElementById('registerView');
    const authBlurOverlay = document.getElementById('authBlurOverlay');

    const splashLoader = document.getElementById('splashLoader');
    const splashStatus = document.getElementById('splashStatus');
    const splashChoices = document.getElementById('splashChoices');

    const welcomeEl = document.getElementById('welcome');
    const logoutBtn = document.getElementById('logout');

    let splashTimer = null;
    let dataLoaded = false;

    function showAuthView(viewName) {
        if (portalShell) portalShell.hidden = true;
        if (authShell) authShell.hidden = false;
        document.body.classList.add('auth-page-body');

        splashView.hidden = viewName !== 'splash';
        loginView.hidden = viewName !== 'login';
        registerView.hidden = viewName !== 'register';

        if (viewName === 'splash') {
            clearTimeout(splashTimer);
            splashLoader.hidden = false;
            splashChoices.hidden = true;
            splashStatus.textContent = 'Preparing your portal...';
            authBlurOverlay.classList.remove('is-blurred');

            splashTimer = setTimeout(() => {
                splashLoader.hidden = true;
                splashStatus.textContent = 'Choose how you want to continue:';
                splashChoices.hidden = false;
                authBlurOverlay.classList.add('is-blurred');
            }, 2200);
        } else {
            clearTimeout(splashTimer);
            authBlurOverlay.classList.add('is-blurred');
        }
    }

    function showPortal(user) {
        clearTimeout(splashTimer);
        if (authShell) authShell.hidden = true;
        if (portalShell) portalShell.hidden = false;
        document.body.classList.remove('auth-page-body');

        if (welcomeEl) welcomeEl.textContent = user.name;
        syncHeaderHeight();

        if (sessionStorage.getItem('svhsJustLoggedIn') === '1') {
            sessionStorage.removeItem('svhsJustLoggedIn');
            showWelcomeToast(user.name);
        }

        if (!dataLoaded) {
            dataLoaded = true;
            loadCliNotices();
            loadPosts();
        }
    }

    // Auth navigation buttons & links
    document.getElementById('goToLoginBtn')?.addEventListener('click', () => showAuthView('login'));
    document.getElementById('goToRegisterBtn')?.addEventListener('click', () => showAuthView('register'));
    document.querySelectorAll('[data-auth-nav]').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showAuthView(link.getAttribute('data-auth-nav'));
        });
    });

    // Register form
    const registerForm = document.getElementById('registerForm');
    const registerFeedback = document.getElementById('registerFeedback');
    if (registerForm) {
        registerForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const name = document.getElementById('regName').value.trim();
            const role = document.getElementById('regRole').value;
            const email = document.getElementById('regEmail').value.trim().toLowerCase();
            const password = document.getElementById('regPassword').value;

            const users = JSON.parse(localStorage.getItem('svhsUsers') || '[]');

            if (users.some((user) => user.email === email)) {
                registerFeedback.className = 'form-feedback error';
                registerFeedback.textContent = 'That email is already registered. Please log in instead.';
                return;
            }

            users.push({ name, role, email, password });
            localStorage.setItem('svhsUsers', JSON.stringify(users));

            registerFeedback.className = 'form-feedback success';
            registerFeedback.textContent = 'Account created! Taking you to log in...';

            setTimeout(() => {
                registerForm.reset();
                registerFeedback.textContent = '';
                document.getElementById('loginEmail').value = email;
                showAuthView('login');
            }, 800);
        });
    }

    // Login form
    const loginForm = document.getElementById('loginForm');
    const loginFeedback = document.getElementById('loginFeedback');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const email = document.getElementById('loginEmail').value.trim().toLowerCase();
            const password = document.getElementById('loginPassword').value;
            const users = JSON.parse(localStorage.getItem('svhsUsers') || '[]');
            const matchedUser = users.find((user) => user.email === email);

            if (!matchedUser) {
                loginFeedback.className = 'form-feedback error';
                loginFeedback.textContent = 'No account found with that email. Please register first.';
                return;
            }
            if (matchedUser.password !== password) {
                loginFeedback.className = 'form-feedback error';
                loginFeedback.textContent = 'Incorrect password. Please try again.';
                return;
            }

            const activeUser = {
                name: matchedUser.name,
                role: matchedUser.role,
                email: matchedUser.email
            };
            sessionStorage.setItem('svhsActiveUser', JSON.stringify(activeUser));
            sessionStorage.setItem('svhsJustLoggedIn', '1');
            loginForm.reset();
            loginFeedback.textContent = '';
            showPortal(activeUser);
        });
    }

    // Log out
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('svhsActiveUser');
            sessionStorage.removeItem('svhsJustLoggedIn');
            showAuthView('splash');
        });
    }

    // 2. KEEP CSS HEADER HEIGHT IN SYNC
    const siteHeader = document.getElementById('siteHeader');
    function syncHeaderHeight() {
        if (!siteHeader) return;
        const h = Math.round(siteHeader.getBoundingClientRect().height);
        if (h > 0 && h !== syncHeaderHeight.last) {
            syncHeaderHeight.last = h;
            document.documentElement.style.setProperty('--header-h', `${h}px`);
        }
    }
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    if (window.ResizeObserver && siteHeader) new ResizeObserver(syncHeaderHeight).observe(siteHeader);

    // 3. WELCOME TOAST — SHOWN ONLY ONCE, RIGHT AFTER A SUCCESSFUL LOGIN
    function showWelcomeToast(name) {
        const region = document.getElementById('toastRegion');
        if (!region) return;

        const toast = document.createElement('div');
        toast.className = 'welcome-toast';

        const icon = document.createElement('div');
        icon.className = 'toast-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = '👋';

        const body = document.createElement('div');
        body.className = 'toast-body';
        const strong = document.createElement('strong');
        strong.textContent = `Welcome back, ${name}!`;
        const sub = document.createElement('span');
        sub.textContent = 'Here are the latest campus notices.';
        body.append(strong, sub);

        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'toast-close';
        close.setAttribute('aria-label', 'Dismiss welcome message');
        close.textContent = '×';

        toast.append(icon, body, close);
        region.appendChild(toast);

        let timer;
        const dismiss = () => {
            clearTimeout(timer);
            toast.classList.add('leaving');
            toast.addEventListener('animationend', () => toast.remove(), { once: true });
        };
        close.addEventListener('click', dismiss);
        timer = setTimeout(dismiss, 5000);
    }

    // 4. LOAD NOTICES FROM NODE SERVER (/api/notices -> notices.json)
    const noticesGrid = document.getElementById('noticesGrid');

    function createNoticeCard(title, message, isNew = false) {
        const article = document.createElement('article');
        article.className = isNew ? 'notice searchable-item is-new' : 'notice searchable-item';
        article.setAttribute('data-title', title);

        const heading = document.createElement('h3');
        heading.textContent = title;
        const paragraph = document.createElement('p');
        paragraph.textContent = message;

        article.append(heading, paragraph);
        return article;
    }

    async function loadCliNotices() {
        if (!noticesGrid || window.location.protocol === 'file:') return;
        try {
            const res = await fetch('/api/notices');
            if (!res.ok) return;
            const cliNotices = await res.json();
            cliNotices.slice().reverse().forEach((n) => {
                noticesGrid.prepend(createNoticeCard(n.title, n.message));
            });
        } catch (err) {
            // Silently ignore if opened without the Node server (e.g. GitHub Pages)
        }
    }

    // 5. WEEK 5: FETCH POSTS FROM PUBLIC API + LOADING, ERROR, & TITLE SEARCH
    const statusEl = document.querySelector('#status');
    const postsEl = document.querySelector('#posts');
    const postSearchEl = document.querySelector('#search');
    let allPosts = [];

    function render(posts) {
        if (!postsEl) return;
        postsEl.innerHTML = '';
        posts.slice(0, 10).forEach((p) => {
            postsEl.appendChild(createNoticeCard(p.title, p.body));
        });
    }

    async function loadPosts() {
        if (!statusEl || !postsEl) return;
        statusEl.classList.remove('is-error');
        statusEl.textContent = 'Loading...';
        try {
            const res = await fetch('https://jsonplaceholder.typicode.com/posts');
            if (!res.ok) throw new Error(`Server answered ${res.status}`);
            allPosts = await res.json();
            statusEl.textContent = '';
            render(allPosts);
        } catch (err) {
            console.error(err);
            statusEl.classList.add('is-error');
            statusEl.textContent = 'Sorry, the posts could not be loaded. Please try again.';
        }
    }

    if (postSearchEl) {
        postSearchEl.addEventListener('input', (e) => {
            const q = e.target.value.trim().toLowerCase();
            const filtered = allPosts.filter((p) => p.title.toLowerCase().includes(q));
            render(filtered);
        });
    }

    // 6. POST A NOTICE (SAVES TO notices.json VIA SERVER + WEEK 5 POST CHALLENGE)
    const noticeForm = document.getElementById('noticeForm');
    const noticeFeedback = document.getElementById('noticeFeedback');

    if (noticeForm && noticesGrid) {
        noticeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value.trim();
            const message = document.getElementById('message').value.trim();
            if (!title || !message) return;

            noticesGrid.prepend(createNoticeCard(title, message, true));
            noticeForm.reset();

            let savedToServer = false;
            if (window.location.protocol !== 'file:') {
                try {
                    const localRes = await fetch('/api/notices', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ title, message })
                    });
                    if (localRes.ok) savedToServer = true;
                } catch (err) {
                    // Ignore when not served by Node
                }
            }

            try {
                const res = await fetch('https://jsonplaceholder.typicode.com/posts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title, body: message, userId: 1 })
                });
                const created = await res.json();
                console.log('POST status:', res.status, created);
            } catch (err) {
                console.error('POST failed:', err);
            }

            if (noticeFeedback) {
                noticeFeedback.textContent = savedToServer
                    ? 'Notice posted and saved to notices.json!'
                    : 'Notice posted.';
                setTimeout(() => { noticeFeedback.textContent = ''; }, 3000);
            }
        });
    }

    // 7. SIDEBAR (STARTS HIDDEN)
    const sidebar = document.getElementById('leftSidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const pageWrapper = document.getElementById('pageWrapper');
    const scrim = document.getElementById('sidebarScrim');
    const mobileQuery = window.matchMedia('(max-width: 63.99rem)');

    function setSidebarHidden(hidden) {
        if (!sidebar || !pageWrapper || !sidebarToggle) return;
        sidebar.classList.toggle('hidden', hidden);
        pageWrapper.classList.toggle('sidebar-hidden', hidden);
        sidebarToggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
        if (scrim) scrim.classList.toggle('show', !hidden && mobileQuery.matches);
    }

    setSidebarHidden(true);

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            setSidebarHidden(!sidebar.classList.contains('hidden'));
        });
    }
    if (scrim) scrim.addEventListener('click', () => setSidebarHidden(true));

    // 8. SOLO SECTION VIEW (HERO ONLY ON HOME)
    const navItems = document.querySelectorAll('.nav-item');
    const allPanels = Array.from(document.querySelectorAll('.content-panel'));
    const homeHeroBlock = document.getElementById('homeHeroBlock');

    function selectNavigatorView(target) {
        const isHome = target === 'all';

        if (mobileQuery.matches) setSidebarHidden(true);

        navItems.forEach((nav) => {
            nav.classList.toggle('active', nav.getAttribute('data-target') === target);
        });

        if (homeHeroBlock) homeHeroBlock.classList.toggle('hero-hidden', !isHome);

        if (isHome) {
            allPanels.forEach((panel) => panel.classList.remove('solo-hidden'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        allPanels.forEach((panel) => panel.classList.toggle('solo-hidden', panel.id !== target));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    navItems.forEach((item) => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            selectNavigatorView(item.getAttribute('data-target'));
        });
    });

    // 9. PORTAL SEARCH
    const portalSearch = document.getElementById('portalSearch');
    const searchResults = document.getElementById('searchResults');

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function runSearch(query) {
        const q = query.trim().toLowerCase();
        if (!q) {
            searchResults.hidden = true;
            searchResults.innerHTML = '';
            return;
        }

        const matches = Array.from(document.querySelectorAll('.searchable-item'))
            .filter((el) => el.textContent.toLowerCase().includes(q));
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
                <button type="button" class="search-result-item" data-sec="${secId}">
                    <strong>${escapeHtml(title)}</strong>
                    <span>${escapeHtml(snippet)}...</span>
                </button>`;
        }).join('');

        searchResults.querySelectorAll('.search-result-item').forEach((btn) => {
            btn.addEventListener('click', () => {
                searchResults.hidden = true;
                selectNavigatorView(btn.getAttribute('data-sec'));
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

    // 10. PHOTO VIEWER WITH PREV / NEXT
    const galleryImages = Array.from(document.querySelectorAll('.gallery-container .popup-trigger'));
    const photoModal = document.getElementById('photoModal');
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    let activePhotoIndex = 0;

    function updateModalPhoto(index) {
        if (!galleryImages.length) return;
        activePhotoIndex = (index + galleryImages.length) % galleryImages.length;
        const img = galleryImages[activePhotoIndex];
        const title = img.getAttribute('alt') || 'Photo';
        const desc = img.getAttribute('data-desc') || '';
        const count = `(${activePhotoIndex + 1} / ${galleryImages.length})`;

        modalImg.src = img.getAttribute('src');
        modalImg.alt = title;
        modalCaption.textContent = desc ? `${title} — ${desc} ${count}` : `${title} ${count}`;
    }

    function openPhotoModal(index) {
        updateModalPhoto(index);
        photoModal.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closePhotoModal() {
        if (!photoModal) return;
        photoModal.hidden = true;
        document.body.style.overflow = '';
    }

    galleryImages.forEach((img, idx) => img.addEventListener('click', () => openPhotoModal(idx)));

    document.getElementById('closePhotoModal')?.addEventListener('click', closePhotoModal);
    document.querySelectorAll('[data-close-photo]').forEach((el) => el.addEventListener('click', closePhotoModal));
    document.querySelector('.modal-prev')?.addEventListener('click', (e) => {
        e.stopPropagation();
        updateModalPhoto(activePhotoIndex - 1);
    });
    document.querySelector('.modal-next')?.addEventListener('click', (e) => {
        e.stopPropagation();
        updateModalPhoto(activePhotoIndex + 1);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePhotoModal();
            if (searchResults) searchResults.hidden = true;
        }
        if (photoModal && !photoModal.hidden) {
            if (e.key === 'ArrowLeft') updateModalPhoto(activePhotoIndex - 1);
            if (e.key === 'ArrowRight') updateModalPhoto(activePhotoIndex + 1);
        }
    });

    // 11. INITIAL SESSION CHECK
    let activeUser = null;
    try {
        activeUser = JSON.parse(sessionStorage.getItem('svhsActiveUser'));
    } catch (err) {
        activeUser = null;
    }

    if (activeUser && activeUser.name) {
        showPortal(activeUser);
    } else {
        showAuthView('splash');
    }
});
