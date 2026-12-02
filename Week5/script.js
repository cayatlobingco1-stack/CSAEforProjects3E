// 1. Sample Campus Notices Data
const notices = [
  {
    title: "First Quarter Midterm Examinations",
    date: "October 14–16",
    category: "academic",
    details: "Exam permits and room assignments are available at the Registrar's Office."
  },
  {
    title: "Annual Science & Technology Fair",
    date: "November 5",
    category: "event",
    details: "Student robotics and research exhibits open to parents at the Main Gymnasium."
  },
  {
    title: "Intramural Basketball & Volleyball Tryouts",
    date: "September 28",
    category: "sports",
    details: "Open to all Grades 7–12 students. Bring PE attire and medical clearance."
  },
  {
    title: "Senior High Track Orientation",
    date: "December 10",
    category: "academic",
    details: "Career guidance session for Grade 10 students choosing Grade 11 strands."
  }
];

const noticeList = document.getElementById("noticeList");
const filterButtons = document.querySelectorAll(".filter-btn");

// Render notices based on selected category
function renderNotices(category = "all") {
  const filtered = category === "all"
    ? notices
    : notices.filter(item => item.category === category);

  noticeList.innerHTML = filtered.map(notice => `
    <div class="notice-item">
      <div>
        <span class="badge">${notice.category}</span>
        <h3 style="margin-top: 0.4rem;">${notice.title}</h3>
        <p>${notice.details}</p>
      </div>
      <strong>${notice.date}</strong>
    </div>
  `).join("");
}

// Filter button click events
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderNotices(btn.dataset.category);
  });
});

// 2. Mobile Menu Toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

// 3. Admissions Form Validation & Submission Feedback
const admissionForm = document.getElementById("admissionForm");
const formMessage = document.getElementById("formMessage");

admissionForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("studentName").value.trim();
  const grade = document.getElementById("gradeLevel").value;
  const email = document.getElementById("email").value.trim();

  if (!name || !grade || !email.includes("@")) {
    formMessage.style.color = "#b91c1c";
    formMessage.textContent = "Please fill out all fields with a valid email address.";
    return;
  }

  formMessage.style.color = "#15803d";
  formMessage.textContent = `Thank you! An admissions packet for ${name} (${grade}) has been sent to ${email}.`;
  admissionForm.reset();
});

// 4. Set Current Year & Initial Render
document.getElementById("year").textContent = new Date().getFullYear();
renderNotices();