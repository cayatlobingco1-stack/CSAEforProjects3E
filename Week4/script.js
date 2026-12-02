document.addEventListener("DOMContentLoaded", function () {
    const splashScreen = document.getElementById("splashScreen");
    const pageContent = document.getElementById("pageContent");
    const loginModal = document.getElementById("loginModal");
    const registerModal = document.getElementById("registerModal");
    const openLoginBtn = document.getElementById("openLoginBtn");
    const openRegisterBtn = document.getElementById("openRegisterBtn");
    const switchToRegisterBtn = document.getElementById("switchToRegisterBtn");
    const switchToLoginBtn = document.getElementById("switchToLoginBtn");
    const toggleBtn = document.getElementById("themeToggle");

    /* Hide normal loading splash */
    function hideSplash() {
        if (!splashScreen) return;
        splashScreen.classList.add("hide");
    }

    window.addEventListener("load", function () {
        setTimeout(hideSplash, 500);
    });

    setTimeout(hideSplash, 1500);

    /* Dropdown menus for keyboard / touch / click */
    const dropdownItems = document.querySelectorAll(".has-dropdown");

    function closeAllDropdowns(exceptItem) {
        dropdownItems.forEach(function (item) {
            if (item !== exceptItem) {
                item.classList.remove("open");
                const btn = item.querySelector(".nav-trigger");
                if (btn) btn.setAttribute("aria-expanded", "false");
            }
        });
    }

    dropdownItems.forEach(function (item) {
        const trigger = item.querySelector(".nav-trigger");
        if (!trigger) return;

        trigger.addEventListener("click", function (event) {
            event.stopPropagation();
            const isOpen = item.classList.contains("open");
            closeAllDropdowns(item);
            item.classList.toggle("open", !isOpen);
            trigger.setAttribute("aria-expanded", String(!isOpen));
        });

        item.querySelectorAll(".dropdown-menu a").forEach(function (link) {
            link.addEventListener("click", function () {
                closeAllDropdowns(null);
            });
        });
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".has-dropdown")) {
            closeAllDropdowns(null);
        }
    });

    /* Background blur state */
    function updateBackgroundBlur() {
        if (!pageContent) return;
        const isAnyOpen =
            (loginModal && loginModal.classList.contains("open")) ||
            (registerModal && registerModal.classList.contains("open"));

        pageContent.classList.toggle("blurred", Boolean(isAnyOpen));
        document.body.style.overflow = isAnyOpen ? "hidden" : "";
    }

    function openModal(modal) {
        if (!modal) return;
        modal.classList.add("open");
        updateBackgroundBlur();
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove("open");
        updateBackgroundBlur();
    }

    function switchModal(fromModal, toModal) {
        closeModal(fromModal);
        openModal(toModal);
    }

    function backToHome(modal) {
        closeModal(modal);
        window.location.hash = "home";
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    if (openLoginBtn) {
        openLoginBtn.addEventListener("click", function () {
            openModal(loginModal);
        });
    }

    if (openRegisterBtn) {
        openRegisterBtn.addEventListener("click", function () {
            openModal(registerModal);
        });
    }

    if (switchToRegisterBtn) {
        switchToRegisterBtn.addEventListener("click", function () {
            switchModal(loginModal, registerModal);
        });
    }

    if (switchToLoginBtn) {
        switchToLoginBtn.addEventListener("click", function () {
            switchModal(registerModal, loginModal);
        });
    }

    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const targetId = btn.getAttribute("data-close-modal");
            closeModal(document.getElementById(targetId));
        });
    });

    document.querySelectorAll("[data-home-modal]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const targetId = btn.getAttribute("data-home-modal");
            backToHome(document.getElementById(targetId));
        });
    });

    [loginModal, registerModal].forEach(function (modal) {
        if (!modal) return;
        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeAllDropdowns(null);
            closeModal(loginModal);
            closeModal(registerModal);
        }
    });

    /* Login & Register form handling */
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();
            const username = document.getElementById("loginUsername").value.trim();
            alert("Welcome, " + username + "! Login is currently a demo.");
            this.reset();
            closeModal(loginModal);
        });
    }

    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", function (event) {
            event.preventDefault();
            const password = document.getElementById("registerPassword").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            if (password !== confirmPassword) {
                alert("Passwords do not match. Please try again.");
                return;
            }

            alert("Registration successful! This is currently a demo.");
            this.reset();
            closeModal(registerModal);
        });
    }

    /* Dynamic notice creation */
    const noticeForm = document.getElementById("noticeForm");
    const noticesSection = document.getElementById("notices");

    if (noticeForm && noticesSection) {
        noticeForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const title = document.getElementById("noticeTitle").value.trim();
            const category = document.getElementById("noticeCategory").value;
            const description = document.getElementById("noticeDescription").value.trim();

            if (!title || !description) return;

            const article = document.createElement("article");
            article.className = "notice";

            const heading = document.createElement("h3");
            heading.textContent = title;

            const para = document.createElement("p");
            para.textContent = description;

            const badge = document.createElement("span");
            badge.className = "notice-badge";
            badge.textContent = category;

            article.append(heading, para, badge);
            noticesSection.append(article);

            alert(
                "Notice Submitted!\n\n" +
                "Title: " + title + "\n" +
                "Category: " + category + "\n" +
                "Description: " + description
            );

            this.reset();
        });
    }

    /* Dark / Light Mode toggle */
    if (toggleBtn) {
        toggleBtn.addEventListener("click", function () {
            const isDark = document.body.classList.toggle("dark-mode");
            toggleBtn.textContent = isDark ? "☀️" : "🌙";
        });
    }
});