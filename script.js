const video = document.getElementById("video");
const gallery = document.getElementById("gallery");
const backBtn = document.getElementById("backBtn");
const closeCamBtn = document.getElementById("closeCam");
const clientInput = document.getElementById("clientName");
const focusUI = document.getElementById("focusUI");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");
const openCameraBtn = document.getElementById("openCameraBtn");
const openGalleryBtn = document.getElementById("openGalleryBtn");
const galleryWrapper = document.getElementById("galleryWrapper");
const galleryLeft = document.getElementById("galleryLeft");
const galleryRight = document.getElementById("galleryRight");

let stream = null;

window.onload = () => {
  const savedImages = JSON.parse(localStorage.getItem("gallery")) || [];
  savedImages.forEach((src, index) => renderImage(src, index));

  const savedName = localStorage.getItem("clientName");
  if (savedName) {
    clientInput.value = savedName;
  }
};

clientInput.addEventListener("input", () => {
  localStorage.setItem("clientName", clientInput.value);
});

openCameraBtn.addEventListener("click", openCamera);
openGalleryBtn.addEventListener("click", openFolder);
backBtn.addEventListener("click", closeFolder);
closeCamBtn.addEventListener("click", stopCamera);
lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) {
    closeLightbox();
  }
});

async function openCamera() {
  if (stream) return;

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false
    });

    video.srcObject = stream;
    video.style.display = "block";
    closeCamBtn.style.display = "flex";
    focusUI.classList.add("active");

    video.onclick = takePhoto;
  } catch (error) {
    alert("Camera not available");
  }
}

function stopCamera() {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  video.srcObject = null;
  video.style.display = "none";
  closeCamBtn.style.display = "none";
  focusUI.classList.remove("active");
  focusUI.classList.remove("flash");
}

function takePhoto() {
  if (!stream || !video.videoWidth || !video.videoHeight) return;

  animateFocus();

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imageData = canvas.toDataURL("image/jpeg", 0.85);

  const savedImages = JSON.parse(localStorage.getItem("gallery")) || [];
  savedImages.unshift(imageData);
  localStorage.setItem("gallery", JSON.stringify(savedImages));

  renderImage(imageData, 0, true);
}

function animateFocus() {
  focusUI.classList.remove("flash");
  void focusUI.offsetWidth;
  focusUI.classList.add("flash");

  setTimeout(() => {
    focusUI.classList.remove("flash");
  }, 220);
}

function openLightbox(src) {
  lightboxImg.src = src;
  lightbox.classList.add("open");
}

function closeLightbox(e) {
  if (e) e.preventDefault();
  lightbox.classList.remove("open");
  lightboxImg.src = "";
}

function renderImage(src, index = 0, prepend = false) {
  const box = document.createElement("div");
  box.className = "img-box";
  box.style.animationDelay = `${(index + 1) * 80}ms`;

  const img = document.createElement("img");
  img.src = src;
  img.alt = "Gallery image";
  img.addEventListener("click", () => openLightbox(src));

  const deleteBtn = document.createElement("div");
  deleteBtn.className = "delete-btn";
  deleteBtn.innerHTML = "✕";

  deleteBtn.onclick = (event) => {
    event.stopPropagation();
    deleteImage(src, box);
  };

  box.appendChild(img);
  box.appendChild(deleteBtn);

  if (prepend) {
    gallery.prepend(box);
    refreshAnimationOrder();
  } else {
    gallery.appendChild(box);
  }
}

function refreshAnimationOrder() {
  const boxes = Array.from(gallery.querySelectorAll(".img-box"));
  boxes.forEach((box, i) => {
    box.style.animationDelay = `${(i + 1) * 80}ms`;
  });
}

const confirmOverlay = document.getElementById("confirmOverlay");
const confirmYes = document.getElementById("confirmYes");
const confirmNo = document.getElementById("confirmNo");
let pendingDeleteSrc = null;
let pendingDeleteEl = null;

function deleteImage(src, element) {
  pendingDeleteSrc = src;
  pendingDeleteEl = element;
  confirmOverlay.classList.add("open");
}

confirmYes.addEventListener("click", () => {
  if (pendingDeleteSrc && pendingDeleteEl) {
    let savedImages = JSON.parse(localStorage.getItem("gallery")) || [];
    savedImages = savedImages.filter((item) => item !== pendingDeleteSrc);
    localStorage.setItem("gallery", JSON.stringify(savedImages));
    pendingDeleteEl.remove();
    refreshAnimationOrder();
    closeLightbox();
  }
  closeConfirm();
});

confirmNo.addEventListener("click", closeConfirm);

confirmOverlay.addEventListener("click", (e) => {
  if (e.target === confirmOverlay) closeConfirm();
});

function closeConfirm() {
  confirmOverlay.classList.remove("open");
  pendingDeleteSrc = null;
  pendingDeleteEl = null;
}

galleryLeft.addEventListener("click", () => {
  gallery.scrollBy({ left: -260, behavior: "smooth" });
});

galleryRight.addEventListener("click", () => {
  gallery.scrollBy({ left: 260, behavior: "smooth" });
});

function openFolder() {
  galleryWrapper.classList.add("active");
  backBtn.style.display = "block";
}

function closeFolder() {
  galleryWrapper.classList.remove("active");
  backBtn.style.display = "none";
}

/* WORKFLOW */
(function initWorkflow() {
  const steps = document.querySelectorAll(".step");
  const saved = JSON.parse(localStorage.getItem("workflowSteps")) || [];

  steps.forEach((step) => {
    const idx = step.getAttribute("data-step");
    if (saved.includes(idx)) {
      activateStep(step);
    }

    step.addEventListener("click", () => {
      if (step.classList.contains("active")) {
        deactivateStep(step);
      } else {
        activateStep(step);
      }
      saveWorkflow();
    });
  });

  function activateStep(step) {
    const color = step.getAttribute("data-color");
    const txt = step.getAttribute("data-text") || "#fff";
    step.classList.add("active");
    step.style.background = color;
    step.style.color = txt;
  }

  function deactivateStep(step) {
    step.classList.remove("active");
    step.style.background = "#f2f2f2";
    step.style.color = "black";
  }

  function saveWorkflow() {
    const active = [];
    steps.forEach((s) => {
      if (s.classList.contains("active")) {
        active.push(s.getAttribute("data-step"));
      }
    });
    localStorage.setItem("workflowSteps", JSON.stringify(active));
  }
})();