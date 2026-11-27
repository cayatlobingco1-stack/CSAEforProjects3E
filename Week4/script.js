window.addEventListener("load", function () {
    const splashScreen = document.getElementById("splashScreen");
    const welcomeInner = document.querySelector(".welcome-inner");

    function revealWelcome() {
        if (welcomeInner) {
            welcomeInner.classList.add("show");
        }
    }

    if (splashScreen) {
        setTimeout(function () {
            splashScreen.classList.add("hide");
            revealWelcome();
        }, 1800);
    } else {
        revealWelcome();
    }
});

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = "flex";
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = "none";
    }
}

function switchModal(currentModal, nextModal) {
    closeModal(currentModal);
    openModal(nextModal);
}

function backToHome(modalId) {
    closeModal(modalId);

    window.location.hash = "home";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

window.addEventListener("click", function (event) {
    const loginModal = document.getElementById("loginModal");
    const registerModal = document.getElementById("registerModal");

    if (event.target === loginModal) {
        closeModal("loginModal");
    }

    if (event.target === registerModal) {
        closeModal("registerModal");
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeModal("loginModal");
        closeModal("registerModal");
    }
});

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const username = document.getElementById("loginUsername").value.trim();

        alert("Welcome, " + username + "! Login is currently a demo.");

        this.reset();
        closeModal("loginModal");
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
        closeModal("registerModal");
    });
}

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