document.addEventListener("DOMContentLoaded", () => {
    const noticeForm = document.querySelector(".sidebar form");
    const titleInput = document.getElementById("title");
    const messageInput = document.getElementById("message");
    const noticesContainer = document.querySelector(".notices");
    const mainContent = document.querySelector(".main-content");

    // 1. Dynamically inject a Search Bar above the notices grid
    const searchInput = document.createElement("input");
    searchInput.type = "text";
    searchInput.placeholder = "Search campus notices...";
    searchInput.style.cssText = `
        width: 100%;
        padding: 10px 14px;
        margin-bottom: 16px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font-size: 14px;
    `;
    mainContent.insertBefore(searchInput, noticesContainer);

    // Helper: Add a delete button to a notice card
    const attachDeleteButton = (article) => {
        article.style.position = "relative";
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "×";
        deleteBtn.title = "Remove notice";
        deleteBtn.style.cssText = `
            position: absolute;
            top: 10px;
            right: 12px;
            background: none;
            border: none;
            font-size: 18px;
            color: #999;
            cursor: pointer;
        `;
        
        deleteBtn.addEventListener("click", () => article.remove());
        article.appendChild(deleteBtn);
    };

    // Attach delete buttons to existing HTML notices
    document.querySelectorAll(".notice").forEach(attachDeleteButton);

    // 2. Handle Form Submission (DOM 'submit' event)
    noticeForm.addEventListener("submit", (event) => {
        event.preventDefault(); // Prevent page reload

        const title = titleInput.value.trim();
        const message = messageInput.value.trim();

        if (!title || !message) {
            alert("Please enter both a title and a message.");
            return;
        }

        // Create new <article class="notice"> element
        const newNotice = document.createElement("article");
        newNotice.classList.add("notice");

        const heading = document.createElement("h3");
        heading.textContent = title;

        const body = document.createElement("p");
        body.textContent = message;

        newNotice.append(heading, body);
        attachDeleteButton(newNotice);

        // Add the new notice to the top of the board
        noticesContainer.prepend(newNotice);

        // Reset the form inputs
        noticeForm.reset();
    });

    // 3. Live Search Filter (DOM 'input' event)
    searchInput.addEventListener("input", (event) => {
        const query = event.target.value.toLowerCase();
        const allNotices = document.querySelectorAll(".notice");

        allNotices.forEach((notice) => {
            const text = notice.textContent.toLowerCase();
            notice.style.display = text.includes(query) ? "block" : "none";
        });
    });
});