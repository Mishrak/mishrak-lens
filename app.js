const STORAGE_KEY = "mishraks_lens_gallery";
const ADMIN_PIN = "9999"; // Change this to your preferred PIN
let galleryImages = [];
let currentCategory = "All";

async function loadGallery() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    galleryImages = JSON.parse(saved);
  } else {
    try {
      const res = await fetch("images.json");
      galleryImages = await res.json();
    } catch {
      galleryImages = [];
    }
  }
  renderGallery();
  renderAdminList();
}

function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(galleryImages));
  renderGallery();
  renderAdminList();
}

function renderGallery() {
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = "";

  const filtered =
    currentCategory === "All"
      ? galleryImages
      : galleryImages.filter((img) => img.category === currentCategory);

  filtered.forEach((img) => {
    const card = document.createElement("div");
    card.className = "gallery-card";
    card.innerHTML = `
      <img src="${img.url}" alt="${img.title}" loading="lazy" />
      <div class="meta">
        <strong>${img.title}</strong>
        <span>${img.category}</span>
      </div>
    `;
    card.addEventListener("click", () => openLightbox(img));
    grid.appendChild(card);
  });
}

// Filters
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderGallery();
  });
});

// Lightbox
const lightbox = document.getElementById("lightbox");
function openLightbox(img) {
  document.getElementById("lightbox-img").src = img.url;
  document.getElementById("lightbox-caption").textContent = `${img.title} — ${img.category}`;
  lightbox.classList.remove("hidden");
}
document.getElementById("lightbox-close").addEventListener("click", () => {
  lightbox.classList.add("hidden");
});

// Client Portal Demo
document.getElementById("portal-btn").addEventListener("click", () => {
  const pin = document.getElementById("portal-pin").value.trim();
  const msg = document.getElementById("portal-msg");
  if (pin === "1234") {
    msg.textContent = "Unlocked! You can link this to your Google Drive, Pic-Time, or Pixieset client album.";
  } else {
    msg.textContent = "Invalid PIN. Try demo PIN: 1234";
  }
});

// Owner Admin Panel
const adminModal = document.getElementById("admin-modal");
document.getElementById("open-admin-btn").addEventListener("click", () => {
  adminModal.classList.remove("hidden");
});
document.getElementById("admin-close").addEventListener("click", () => {
  adminModal.classList.add("hidden");
});

document.getElementById("admin-login-btn").addEventListener("click", () => {
  const pin = document.getElementById("admin-pin-input").value.trim();
  if (pin === ADMIN_PIN) {
    document.getElementById("admin-login-box").classList.add("hidden");
    document.getElementById("admin-controls").classList.remove("hidden");
  } else {
    alert("Incorrect Admin PIN");
  }
});

document.getElementById("add-image-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("img-title").value.trim();
  const category = document.getElementById("img-category").value;
  const url = document.getElementById("img-url").value.trim();

  galleryImages.unshift({
    id: Date.now().toString(),
    title,
    category,
    url
  });
  saveLocal();
  e.target.reset();
});

function renderAdminList() {
  const list = document.getElementById("admin-image-list");
  list.innerHTML = "";
  galleryImages.forEach((img) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${img.title}</strong> (${img.category})</span>
      <button class="btn danger" style="padding:0.25rem 0.6rem;font-size:0.8rem;">Delete</button>
    `;
    li.querySelector("button").addEventListener("click", () => {
      galleryImages = galleryImages.filter((item) => item.id !== img.id);
      saveLocal();
    });
    list.appendChild(li);
  });
}

document.getElementById("export-json-btn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(galleryImages, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "images.json";
  a.click();
});

document.getElementById("reset-gallery-btn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  loadGallery();
});

loadGallery();
