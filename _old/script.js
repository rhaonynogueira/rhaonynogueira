const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "✕" : "☰";
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.textContent = "☰";
    });
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();


// ==========================
// NAVEGAÇÃO YOUTUBE SHORTS
// ==========================

const reelsContainer = document.getElementById("reels-container");
const reelsNext = document.querySelector(".reels-next");
const reelsPrev = document.querySelector(".reels-prev");

if (reelsContainer && reelsNext && reelsPrev) {

  reelsNext.addEventListener("click", () => {
    reelsContainer.scrollBy({
      left: reelsContainer.clientWidth * 0.8,
      behavior: "smooth"
    });
  });

  reelsPrev.addEventListener("click", () => {
    reelsContainer.scrollBy({
      left: -reelsContainer.clientWidth * 0.8,
      behavior: "smooth"
    });
  });

}