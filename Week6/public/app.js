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

    // 2. NOTICES: LOAD FROM THE EXPRESS API (GET /api/notices)
    const noticeForm = document.getElementById('noticeForm');
    const noticeFeedback = document.getElementById('noticeFeedback');
    const noticesGrid = document.getElementById('noticesGrid');

    // Build one notice card (used for API notices and for newly posted ones)
    function buildNoticeCard(title, message, extraClass) {
        const article = document.createElement('article');
        article.className = 'notice searchable-item' + (extraClass ? ` ${extraClass}` : '');
        article.setAttribute('data-title', title);

        const heading = document.createElement('h3');
        heading.textContent = title;

        const paragraph = document.createElement('p');
        paragraph.textContent = message;

        article.appendChild(heading);
        article.appendChild(paragraph);
        return article;
    }

    async function loadNotices() {
        if (!noticesGrid) return;
        try {
            const response = await fetch('/api/notices');
            if (!response.ok) throw new Error(`Server answered ${response.status}`);
            const notices = await response.json();

            noticesGrid.innerHTML = '';
            if (!notices.length) {
                noticesGrid.innerHTML = '<p class="notice-feedback">No notices yet.</p>';
                return;
            }
            notices.forEach((n) => noticesGrid.appendChild(buildNoticeCard(n.title, n.message)));
        } catch (err) {
            console.error(err);
            noticesGrid.innerHTML =
                '<p class="notice-feedback">Could not load notices. Start the server with <strong>node server.js</strong> and open <strong>http://localhost:3001</strong>.</p>';
        }
    }

    loadNotices();

    // POST A NOTICE (shown on the page only for now; POST /api/notices comes next week)
    if (noticeForm && noticesGrid) {
        noticeForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const titleInput = document.getElementById('title');
            const messageInput = document.getElementById('message');

            const title = titleInput.value.trim();
            const message = messageInput.value.trim();
            if (!title || !message) return;

            // Remove the "No notices yet" / error message if it is showing
            const statusMsg = noticesGrid.querySelector('.notice-feedback');
            if (statusMsg) statusMsg.remove();

            noticesGrid.prepend(buildNoticeCard(title, message, 'local-notice'));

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
            themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙 ';
        }
    }

    applyTheme(localStorage.getItem('svhsTheme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = htmlEl.getAttribute('data-theme');
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    // 4. HIDE / SHOW SIDEBAR (ALWAYS STARTS HIDDEN UPON LOGIN ON ALL SCREENS)
    const sidebarToggle = document.getElementById('sidebarToggle');
    const pageWrapper = document.getElementById('pageWrapper');

    function setSidebarHidden(hidden) {
        if (!sidebar || !pageWrapper || !sidebarToggle) return;
        sidebar.classList.toggle('hidden', hidden);
        pageWrapper.classList.toggle('sidebar-hidden', hidden);
        sidebarToggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
    }

    // Always start closed when page loads; click ☰ to open
    setSidebarHidden(true);

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            const isHidden = !sidebar.classList.contains('hidden');
            setSidebarHidden(isHidden);
        });
    }

    const mobileQuery = window.matchMedia('(max-width: 63.99rem)');

    // 5. NAVIGATOR SOLO SECTION VIEW (HERO ONLY ON HOME, FOOTER ALWAYS IDENTICAL)
    const navItems = document.querySelectorAll('.nav-item');
    const allPanels = Array.from(document.querySelectorAll('.content-panel'));
    const homeHeroBlock = document.getElementById('homeHeroBlock');

    function selectNavigatorView(target) {
        const isHome = target === 'all';

        if (mobileQuery.matches) {
            setSidebarHidden(true);
        }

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

    // 6. PORTAL SEARCH DROPDOWN (notices come from GET /api/search?term=...)
    const portalSearch = document.getElementById('portalSearch');
    const searchResults = document.getElementById('searchResults');

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // Ask the server which notices match the term
    async function searchNoticesOnServer(term) {
        try {
            const response = await fetch(`/api/search?term=${encodeURIComponent(term)}`);
            if (!response.ok) return [];
            return await response.json();
        } catch (err) {
            console.error(err);
            return [];
        }
    }

    let latestSearchId = 0;

    async function runSearch(query) {
        const q = query.trim().toLowerCase();
        if (!q) {
            latestSearchId++;
            searchResults.hidden = true;
            searchResults.innerHTML = '';
            return;
        }

        const thisSearch = ++latestSearchId;

        // Notices from the API (the server decides which ones match)
        const serverNotices = await searchNoticesOnServer(query.trim());

        // Everything else on the page (sections, programs, deadlines...),
        // plus notices posted from the form that the server doesn't know about
        const searchableEls = Array.from(document.querySelectorAll('.searchable-item'));
        const pageMatches = searchableEls.filter((el) => {
            const isApiNotice = el.matches('.notice:not(.local-notice)');
            return !isApiNotice && el.textContent.toLowerCase().includes(q);
        });

        // A newer keystroke started another search: drop this old answer
        if (thisSearch !== latestSearchId) return;

        const items = [
            ...serverNotices.map((n) => ({
                title: n.title,
                snippet: `${n.title} ${n.message}`.replace(/\s+/g, ' ').trim().slice(0, 95),
                secId: 'notices'
            })),
            ...pageMatches.map((el) => {
                const parentSection = el.closest('section[id]');
                return {
                    title: el.getAttribute('data-title') || el.querySelector('h3, strong, td')?.textContent?.trim() || 'Item',
                    snippet: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 95),
                    secId: parentSection ? parentSection.id : 'notices'
                };
            })
        ];

        searchResults.hidden = false;

        if (!items.length) {
            searchResults.innerHTML = `<div class="search-empty">No results found for "<strong>${escapeHtml(query)}</strong>".</div>`;
            return;
        }

        searchResults.innerHTML = items.slice(0, 8).map((item) => `
                <button type="button" class="search-result-item" data-sec="${escapeHtml(item.secId)}">
                    <strong>${escapeHtml(item.title)}</strong>
                    <span>${escapeHtml(item.snippet)}...</span>
                </button>
            `).join('');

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
});