document.addEventListener('DOMContentLoaded', () => {
    // 0. KEEP CSS HEADER HEIGHT IN SYNC (header wraps on small screens)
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

    // 1. SESSION USER & LOG OUT
    const welcomeEl = document.getElementById('welcome');
    const logoutBtn = document.getElementById('logout');

    let activeUser = null;
    try {
        activeUser = JSON.parse(sessionStorage.getItem('svhsActiveUser'));
    } catch (err) {
        activeUser = null;
    }

    if (!activeUser || !activeUser.name) {
        window.location.replace('splash.html');
        return;
    }

    if (welcomeEl) welcomeEl.textContent = activeUser.name;

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('svhsActiveUser');
            sessionStorage.removeItem('svhsJustLoggedIn');
            window.location.replace('splash.html');
        });
    }

    // 2. WELCOME TOAST — SHOWN ONLY ONCE, RIGHT AFTER A SUCCESSFUL LOGIN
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

    if (sessionStorage.getItem('svhsJustLoggedIn') === '1') {
        sessionStorage.removeItem('svhsJustLoggedIn'); // refresh will NOT show it again
        showWelcomeToast(activeUser.name);
    }

    // 3. POST A NOTICE (TEMPORARY — ONLY IN THE DOM)
    const noticeForm = document.getElementById('noticeForm');
    const noticeFeedback = document.getElementById('noticeFeedback');
    const noticesGrid = document.getElementById('noticesGrid');

    if (noticeForm && noticesGrid) {
        noticeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value.trim();
            const message = document.getElementById('message').value.trim();
            if (!title || !message) return;

            const article = document.createElement('article');
            article.className = 'notice searchable-item is-new';
            article.setAttribute('data-title', title);

            const heading = document.createElement('h3');
            heading.textContent = title;
            const paragraph = document.createElement('p');
            paragraph.textContent = message;

            article.append(heading, paragraph);
            noticesGrid.prepend(article);
            noticeForm.reset();

            if (noticeFeedback) {
                noticeFeedback.textContent = 'Notice posted.';
                setTimeout(() => { noticeFeedback.textContent = ''; }, 3000);
            }
        });
    }

    // 4. LIGHT / DARK MODE
    const themeToggle = document.getElementById('themeToggle');
    const htmlEl = document.documentElement;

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

    // 5. SIDEBAR (STARTS HIDDEN)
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

    // 6. SOLO SECTION VIEW (HERO ONLY ON HOME)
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

    // 7. PORTAL SEARCH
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

    // 8. PHOTO VIEWER WITH PREV / NEXT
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
});