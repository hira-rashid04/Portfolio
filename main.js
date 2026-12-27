// Profile links and email used by every button on the site.
const LINKS = {
  linkedin: "https://www.linkedin.com/in/hira-rashid-6a8524328",
  github: "https://github.com/hira-rashid04",
  email: "hirarasheed599@gmail.com",
};

// 0. LinkedIn, GitHub and Gmail buttons
document.querySelectorAll("[data-link]").forEach((link) => {
  const name = link.dataset.link;
  const compose = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(LINKS.email);
  const address = name === "gmail" ? LINKS.email && compose : LINKS[name];
  if (address) {
    link.href = address;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", link.title + " (opens in a new tab)");
    return;
  }
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const note = link.closest("ul").nextElementSibling;
    note.textContent = link.title + " link will be added soon.";
    note.hidden = false;
  });
});

// 1. Mobile menu
const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuButton.focus(); }
});

// 2. Back to top
const toTop = document.querySelector(".to-top");
window.addEventListener("scroll", () => { toTop.hidden = window.scrollY < 500; }, { passive: true });
toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  document.querySelector(".brand").focus({ preventScroll: true });
});

// 3. Tabs, used in Roadmap. Arrow keys move between tabs.
document.querySelectorAll("[role=tablist]").forEach((list) => {
  const tabs = [...list.querySelectorAll("[role=tab]")];
  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.querySelector("#" + t.getAttribute("aria-controls")).hidden = !on;
  });
  list.addEventListener("click", (event) => {
    const tab = event.target.closest("[role=tab]");
    if (tab) select(tab);
  });
  list.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
    select(next);
    next.focus();
  });
  select(tabs[0]);
});

// 4. Project filters and search
const cards = [...document.querySelectorAll(".filters ~ .projects .project")];
if (cards.length) {
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const empty = document.querySelector(".empty");
  const count = document.querySelector("#project-count");

  const find = document.querySelector("#find-project");
  let filter = "all";

  const update = () => {
    const word = find.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      const inCategory = filter === "all" || card.dataset.category.split(" ").includes(filter);
      card.hidden = !(inCategory && card.textContent.toLowerCase().includes(word));
      if (!card.hidden) shown += 1;
    });
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    empty.hidden = shown > 0;
    count.textContent = "Showing " + shown + " of " + cards.length + " projects";
  };
  buttons.forEach((b) => b.addEventListener("click", () => { filter = b.dataset.filter; update(); }));
  find.addEventListener("input", update);
  document.querySelector("#reset-projects").addEventListener("click", () => {
    filter = "all";
    find.value = "";
    update();
    find.focus();
  });
  update();
}

// 5. Contact form. It checks the input but does not send it, and says so.
const form = document.querySelector("#contact-form");
if (form) {
  const result = document.querySelector(".form-result");
  const messages = {
    name: "Enter your name.",
    email: "Enter your email address.",
    subject: "Enter a subject.",
    message: "Write a message.",
  };
  const check = (field) => {
    const value = field.value.trim();
    let error = value ? "" : messages[field.name];
    if (value && field.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      error = "Enter a complete email address, such as name@example.com.";
    }
    const box = document.querySelector("#" + field.id + "-error");
    box.textContent = error;
    box.hidden = !error;
    field.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  };
  const fields = [...form.querySelectorAll("input, textarea")];
  fields.forEach((f) => f.addEventListener("input", () => {
    if (f.getAttribute("aria-invalid") === "true") check(f);
  }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const bad = fields.filter((f) => !check(f));
    result.hidden = bad.length > 0;
    if (bad.length) { bad[0].focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    const link = document.querySelector("#mail-link");
    const body = data.message + "\n\n" + data.name + "\n" + data.email;
    link.href = "mailto:" + LINKS.email + "?subject=" + encodeURIComponent(data.subject) + "&body=" + encodeURIComponent(body);
    result.focus();
  });
}
