document.addEventListener('DOMContentLoaded', () => {
    // 1. SPLASH LOADING SCREEN
    const splashScreen = document.getElementById('splashScreen');
    const skipSplashBtn = document.getElementById('skipSplashBtn');

    function hideSplash() {
        if (!splashScreen || splashScreen.classList.contains('done')) return;
        splashScreen.classList.add('done');
        setTimeout(() => {
            splashScreen.hidden = true;
        }, 350);
    }

    window.addEventListener('load', () => {
        setTimeout(hideSplash, 1100);
    });
    setTimeout(hideSplash, 2500);
    if (skipSplashBtn) skipSplashBtn.addEventListener('click', hideSplash);


    // 2. LIGHT MODE & DARK MODE TOGGLE
    const themeToggle = document.getElementById('themeToggle');
    const htmlEl = document.documentElement;

    function applyTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem('svhsTheme', theme);
        if (themeToggle) {
            themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    }

    applyTheme(localStorage.getItem('svhsTheme') || 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = htmlEl.getAttribute('data-theme');
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }


    // 3. HIDE / SHOW SIDEBAR
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('leftSidebar');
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


    // 4. NAVIGATOR SOLO SECTION VIEW (WELCOME VISIBLE ONLY ON HOME)
    const navItems = document.querySelectorAll('.nav-item');
    const allPanels = Array.from(document.querySelectorAll('.content-panel'));
    const welcomeBlock = document.getElementById('welcomeBlock');

    function updateWelcomeVisibility(target) {
        if (!welcomeBlock) return;
        const showWelcomeOnHomeOnly = target === 'all';
        welcomeBlock.classList.toggle('welcome-hidden', !showWelcomeOnHomeOnly);
    }

    function selectNavigatorView(target) {
        navItems.forEach(nav => {
            nav.classList.toggle('active', nav.getAttribute('data-target') === target);
        });

        updateWelcomeVisibility(target);

        if (target === 'all') {
            allPanels.forEach(panel => panel.classList.remove('solo-hidden'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        const chosen = document.getElementById(target);
        allPanels.forEach(panel => {
            panel.classList.toggle('solo-hidden', panel.id !== target);
        });

        if (chosen) {
            chosen.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    updateWelcomeVisibility('all');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            selectNavigatorView(item.getAttribute('data-target'));
        });
    });


    // 5. POST A NOTICE (Title & Message only + Date & Time below message)
    const noticeForm = document.getElementById('noticeForm');
    const noticeFeedback = document.getElementById('noticeFeedback');
    const noticesGrid = document.getElementById('noticesGrid');

    function formatNoticeTimestamp(date = new Date()) {
        return date.toLocaleString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    if (noticeForm && noticesGrid) {
        noticeForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const titleInput = document.getElementById('title');
            const messageInput = document.getElementById('message');
            const title = titleInput ? titleInput.value.trim() : '';
            const message = messageInput ? messageInput.value.trim() : '';

            if (!title || !message) return;

            const postedAt = formatNoticeTimestamp(new Date());

            const card = document.createElement('article');
            card.className = 'notice searchable-item';
            card.setAttribute('data-title', title);

            const heading = document.createElement('h3');
            heading.textContent = title;

            const bodyEl = document.createElement('p');
            bodyEl.textContent = message;

            const timeEl = document.createElement('p');
            timeEl.className = 'notice-timestamp';
            timeEl.textContent = `Posted: ${postedAt}`;

            // Order: Title -> Message -> Date & Time at the bottom
            card.append(heading, bodyEl, timeEl);
            noticesGrid.prepend(card);

            noticeForm.reset();

            if (noticeFeedback) {
                noticeFeedback.textContent = `Posted on ${postedAt}!`;
                setTimeout(() => {
                    noticeFeedback.textContent = '';
                }, 3000);
            }
        });
    }


    // 6. PER-RUN LOGIN / REGISTER
    localStorage.removeItem('svhsRegisteredUsers');
    localStorage.removeItem('svhsUser');

    const authBtn = document.getElementById('authBtn');
    const authModal = document.getElementById('authModal');
    const backToHomeBtn = document.getElementById('backToHomeBtn');
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authModalTitle = document.getElementById('authModalTitle');
    const authFeedback = document.getElementById('authFeedback');
    const photoModal = document.getElementById('photoModal');

    let sessionUsers = [];
    let activeSessionUser = null;

    function updateAuthButtonLabel() {
        if (!authBtn) return;
        authBtn.textContent = activeSessionUser && activeSessionUser.name
            ? `👤 ${activeSessionUser.name}`
            : '👤 Log In';
    }
    updateAuthButtonLabel();

    function switchAuthTab(mode) {
        const isLogin = mode === 'login';
        tabLogin.classList.toggle('active', isLogin);
        tabRegister.classList.toggle('active', !isLogin);
        tabLogin.setAttribute('aria-selected', isLogin ? 'true' : 'false');
        tabRegister.setAttribute('aria-selected', !isLogin ? 'true' : 'false');

        loginForm.hidden = !isLogin;
        registerForm.hidden = isLogin;
        authModalTitle.textContent = isLogin
            ? 'Log In to SVHS-LA Portal'
            : 'Register an SVHS-LA Account';
        authFeedback.textContent = '';
        authFeedback.classList.remove('error');
    }

    function openAuthModal() {
        switchAuthTab(sessionUsers.length ? 'login' : 'register');
        authModal.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closeAuthModal() {
        authModal.hidden = true;
        if (!photoModal || photoModal.hidden) {
            document.body.style.overflow = '';
        }
    }

    if (authBtn) authBtn.addEventListener('click', openAuthModal);
    if (backToHomeBtn) {
        backToHomeBtn.addEventListener('click', () => {
            closeAuthModal();
            selectNavigatorView('all');
        });
    }

    if (tabLogin) tabLogin.addEventListener('click', () => switchAuthTab('login'));
    if (tabRegister) tabRegister.addEventListener('click', () => switchAuthTab('register'));

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullName = document.getElementById('regName').value.trim();
            const role = document.getElementById('regRole').value;
            const email = document.getElementById('regEmail').value.trim().toLowerCase();
            const password = document.getElementById('regPassword').value;

            const exists = sessionUsers.some(u => u.email === email);
            if (exists) {
                authFeedback.classList.add('error');
                authFeedback.textContent = 'This email is already registered in this session. Please log in instead.';
                return;
            }

            sessionUsers.push({ name: fullName, role, email, password });

            registerForm.reset();
            switchAuthTab('login');
            document.getElementById('loginEmail').value = email;
            authFeedback.classList.remove('error');
            authFeedback.textContent = `Registration complete for ${fullName}! You can now log in.`;
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim().toLowerCase();
            const password = document.getElementById('loginPassword').value;

            const matchedUser = sessionUsers.find(u => u.email === email);

            if (!matchedUser) {
                authFeedback.classList.add('error');
                authFeedback.textContent = 'Account not found. Please register first before logging in.';
                return;
            }

            if (matchedUser.password !== password) {
                authFeedback.classList.add('error');
                authFeedback.textContent = 'Incorrect password. Please try again.';
                return;
            }

            activeSessionUser = { name: matchedUser.name, role: matchedUser.role, email: matchedUser.email };
            updateAuthButtonLabel();
            authFeedback.classList.remove('error');
            authFeedback.textContent = `Welcome back, ${matchedUser.name}! You are now logged in for this session.`;
        });
    }


    // 7. SEARCH BAR
    const portalSearch = document.getElementById('portalSearch');
    const searchResults = document.getElementById('searchResults');

    function escapeHtml(str) {
        return str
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
        const matches = searchableEls.filter(el => el.textContent.toLowerCase().includes(q));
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
                </button>
            `;
        }).join('');

        searchResults.querySelectorAll('.search-result-item').forEach(btn => {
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


    // 8. POP-UP PHOTO VIEWER WITH PREV / NEXT
    const galleryImages = Array.from(document.querySelectorAll('.gallery-container .popup-trigger'));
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
        if (!authModal || authModal.hidden) {
            document.body.style.overflow = '';
        }
    }

    galleryImages.forEach((img, idx) => {
        img.addEventListener('click', () => openPhotoModal(idx));
    });

    if (closePhotoModalBtn) closePhotoModalBtn.addEventListener('click', closePhotoModal);
    document.querySelectorAll('[data-close-photo]').forEach(el => {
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