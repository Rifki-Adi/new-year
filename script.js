// =====================================================
// Konfigurasi Foto (image/1.jpg s/d image/12.jpg) & Pesan
// Ubah "label" jika ingin memberi keterangan singkat di bawah polaroid
// =====================================================
const PHOTOS_DATA = [
  { label: "01", photo: "image/1.jpeg", theme: "theme-blue", rot: "-8deg" },
  { label: "02", photo: "image/2.jpeg", theme: "theme-gold", rot: "6deg" },
  { label: "03", photo: "image/3.jpeg", theme: "theme-blue", rot: "-5deg" },
  { label: "04", photo: "image/4.jpeg", theme: "theme-gold", rot: "7deg" },
  { label: "05", photo: "image/5.jpeg", theme: "theme-blue", rot: "-9deg" },
  { label: "06", photo: "image/6.jpeg", theme: "theme-gold", rot: "5deg" },
  { label: "07", photo: "image/7.jpeg", theme: "theme-blue", rot: "-6deg" },
  { label: "08", photo: "image/8.jpeg", theme: "theme-gold", rot: "8deg" },
  { label: "09", photo: "image/9.jpeg", theme: "theme-blue", rot: "-7deg" },
  { label: "10", photo: "image/10.jpeg", theme: "theme-gold", rot: "6deg" },
  { label: "11", photo: "image/11.jpeg", theme: "theme-blue", rot: "-5deg" },
  { label: "12", photo: "image/12.jpeg", theme: "theme-gold", rot: "7deg" }
];

const FINALE_CAPTIONS = [
  "Terima kasih sudah jadi bagian dari 2026.",
  "Semoga 2027 berjalan lebih baik untuk kita.",
  "Selamat Tahun Baru 2027.",
  "Semoga sehat dan bahagia selalu."
];

// DOM Elements
const bgMusic = document.getElementById("bg-music");
const muteBtn = document.getElementById("mute-btn");
const volumeSlider = document.getElementById("volume-slider");

const sceneOpening = document.getElementById("scene-opening");
const sceneLetter1 = document.getElementById("scene-letter-1");
const sceneFlyby = document.getElementById("scene-flyby");
const sceneLetter2 = document.getElementById("scene-letter-2");
const sceneFinale = document.getElementById("scene-finale");

const startBtn = document.getElementById("start-btn");
const scatteredPolaroids = document.getElementById("scattered-polaroids");
const letter1 = document.getElementById("letter-1");
const foldOverlay1 = document.getElementById("fold-overlay-1");
const foldDot1 = document.getElementById("fold-dot-1");
const beginFold1 = document.getElementById("begin-fold-1");
const foldHint1 = document.getElementById("fold-hint-1");
const foldSteps1 = document.getElementById("fold-steps-1");

const polaroidTrack = document.getElementById("polaroid-track");

const letter2 = document.getElementById("letter-2");
const foldOverlay2 = document.getElementById("fold-overlay-2");
const foldDot2 = document.getElementById("fold-dot-2");
const beginFold2 = document.getElementById("begin-fold-2");
const foldHint2 = document.getElementById("fold-hint-2");
const foldSteps2 = document.getElementById("fold-steps-2");
const upwardPlane = document.getElementById("upward-plane");

const finalePhotoStage = document.querySelector(".finale-photo-stage");
const finaleHeartWrap = document.getElementById("finale-heart-wrap");
const finaleMaskBox = document.getElementById("finale-mask-box");
const finalePhoto = document.getElementById("finale-photo");
const finalePlaceholder = document.getElementById("finale-placeholder");
const finaleNum = document.getElementById("finale-num");
const finalePath = document.getElementById("finale-path");
const finaleCaption = document.getElementById("finale-caption");
const finaleControls = document.getElementById("finale-controls");
const replayBtn = document.getElementById("replay-btn");

let fireworksActive = true;
let particleTextMode = null; // null | "5".."1" | "Happy\nNew\nYear" | "2027"
let particleFontSize = 145;
let particleCenterYRatio = 0.44;
let particlePoints = [];
let finaleTimer = null;

function showScene(activeScene) {
  [sceneOpening, sceneLetter1, sceneFlyby, sceneLetter2, sceneFinale].forEach((s) => {
    s.classList.toggle("active", s === activeScene);
  });
}

// =====================================================
// Audio Controls (Direct HTML5 Audio, Guaranteed Sound & Loop)
// =====================================================
function playBackgroundMusic() {
  bgMusic.loop = true;
  bgMusic.volume = Number(volumeSlider.value);
  bgMusic.play().catch(() => {
    // Jika browser memblokir autoplay, putar otomatis pada sentuhan/klik pertama
    const unlockAudio = () => {
      bgMusic.play().catch(() => { });
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
  });
}

muteBtn.addEventListener("click", () => {
  bgMusic.muted = !bgMusic.muted;
  muteBtn.textContent = bgMusic.muted ? "🔇" : "🔊";
});

volumeSlider.addEventListener("input", () => {
  bgMusic.volume = Number(volumeSlider.value);
  if (bgMusic.volume > 0 && bgMusic.muted) {
    bgMusic.muted = false;
    muteBtn.textContent = "🔊";
  }
});

// =====================================================
// Timeline Sequence (Langsung Countdown Saat Halaman Dibuka)
// =====================================================
startBtn.addEventListener("click", () => {
  playBackgroundMusic();
  showScene(null);
  runCountdownSequence();
});

function runCountdownSequence() {
  const counts = ["5", "4", "3", "2", "1"];
  let idx = 0;

  function nextCount() {
    if (idx < counts.length) {
      setParticleText(counts[idx], 185, 0.45);
      idx++;
      setTimeout(nextCount, 950);
    } else {
      setParticleText("Happy\nNew Year\n2027", 92, 0.42);
      launchBurst(6);
      setTimeout(() => {
        particlePoints = [];
        particleTextMode = null;
        startSceneLetter1();
      }, 3400);
    }
  }
  nextCount();
}

// =====================================================
// Interactive Origami Folding (Tap OR Drag to Fold!)
// =====================================================
const FOLD_INSTRUCTIONS = [
  {
    step: 1,
    hint: "1/4 • Tarik atau ketuk sudut kiri atas ke tengah",
    arrow: "M 12 14 Q 30 8 46 28",
    dx: 1,
    dy: 0.7
  },
  {
    step: 2,
    hint: "2/4 • Tarik atau ketuk sudut kanan atas ke tengah",
    arrow: "M 88 14 Q 70 8 54 28",
    dx: -1,
    dy: 0.7
  },
  {
    step: 3,
    hint: "3/4 • Lipat kertas menjadi dua dari kanan ke kiri",
    arrow: "M 88 66 Q 68 56 50 66",
    dx: -1,
    dy: 0
  },
  {
    step: 4,
    hint: "4/4 • Ketuk atau tarik ke atas untuk menerbangkan",
    arrow: "M 50 56 Q 50 38 50 18",
    dx: 0,
    dy: -1
  }
];

function setupInteractiveFold({
  letterEl,
  overlayEl,
  dotEl,
  beginBtn,
  hintEl,
  stepsEl,
  onStart,
  onComplete
}) {
  let stepIndex = 0;
  let active = false;
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  const arrowEl = overlayEl.querySelector(".guide-arrow");
  const dots = stepsEl.querySelectorAll("span");

  function updateGuide() {
    const info = FOLD_INSTRUCTIONS[stepIndex];
    if (!info) return;
    letterEl.dataset.step = String(info.step);
    hintEl.textContent = info.hint;
    if (arrowEl) arrowEl.setAttribute("d", info.arrow);
    dots.forEach((d, i) => {
      d.classList.toggle("done", i < stepIndex);
      d.classList.toggle("active", i === stepIndex);
    });
    // Reset inline drag offset
    dotEl.style.marginLeft = "0px";
    dotEl.style.marginTop = "0px";
  }

  function advanceFold() {
    if (!active) return;
    const completedStep = stepIndex + 1;
    letterEl.classList.add(`fold-step-${completedStep}`);
    stepIndex++;

    if (stepIndex < FOLD_INSTRUCTIONS.length) {
      updateGuide();
    } else {
      // Final step completed: launch paper airplane!
      active = false;
      overlayEl.classList.remove("visible");
      dots.forEach((d) => {
        d.classList.remove("active");
        d.classList.add("done");
      });
      hintEl.textContent = "Pesawat meluncur...";
      setTimeout(() => onComplete(), 650);
    }
  }

  function startFolding() {
    if (active) return;
    active = true;
    stepIndex = 0;
    beginBtn.classList.add("hidden");
    hintEl.classList.remove("hidden");
    stepsEl.classList.remove("hidden");
    overlayEl.classList.add("visible");
    if (onStart) onStart();
    updateGuide();
  }

  beginBtn.onclick = startFolding;

  dotEl.onpointerdown = (e) => {
    if (!active) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    dotEl.setPointerCapture(e.pointerId);
  };

  dotEl.onpointermove = (e) => {
    if (!dragging || !active) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 8) moved = true;
    const clampedX = Math.max(-95, Math.min(95, dx));
    const clampedY = Math.max(-95, Math.min(95, dy));
    dotEl.style.marginLeft = `${clampedX}px`;
    dotEl.style.marginTop = `${clampedY}px`;
  };

  const finishPointer = (e) => {
    if (!dragging || !active) return;
    dragging = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const info = FOLD_INSTRUCTIONS[stepIndex];
    const dist = Math.hypot(dx, dy);
    const projection = info ? dx * info.dx + dy * info.dy : 0;

    // Berhasil jika diketuk langsung ATAU ditarik ke arah lipatan
    if (!moved || dist < 18 || projection > 28) {
      advanceFold();
    } else {
      dotEl.style.marginLeft = "0px";
      dotEl.style.marginTop = "0px";
    }
  };

  dotEl.onpointerup = finishPointer;
  dotEl.onpointercancel = finishPointer;
}

function startSceneLetter1() {
  showScene(sceneLetter1);
  buildScatteredPolaroids();

  setupInteractiveFold({
    letterEl: letter1,
    overlayEl: foldOverlay1,
    dotEl: foldDot1,
    beginBtn: beginFold1,
    hintEl: foldHint1,
    stepsEl: foldSteps1,
    onStart: () => {
      scatteredPolaroids.style.opacity = "0";
    },
    onComplete: () => {
      letter1.classList.add("fold-launch");
      setTimeout(startSceneFlyby, 600);
    }
  });
}

function startSceneFlyby() {
  showScene(sceneFlyby);
  buildMonthlyTrack();
  polaroidTrack.classList.remove("scrolling");
  void polaroidTrack.offsetWidth;
  polaroidTrack.classList.add("scrolling");

  setTimeout(startSceneLetter2, 13800);
}

function startSceneLetter2() {
  showScene(sceneLetter2);

  setupInteractiveFold({
    letterEl: letter2,
    overlayEl: foldOverlay2,
    dotEl: foldDot2,
    beginBtn: beginFold2,
    hintEl: foldHint2,
    stepsEl: foldSteps2,
    onComplete: () => {
      letter2.classList.add("fold-launch");
      upwardPlane.classList.remove("hidden");
      upwardPlane.classList.add("launch");
      setTimeout(startSceneFinale, 1900);
    }
  });
}

function startSceneFinale() {
  showScene(sceneFinale);
  // Posisikan teks partikel "2027" rapi di langit bawah tepat di atas skyline kota
  setParticleText("2027", 150, 0.67);
  launchBurst(6);

  finalePhotoStage.classList.remove("visible");
  finaleControls.classList.add("hidden");

  let photoIdx = 0;

  function renderFinaleSlide(index) {
    const safeIdx = index % PHOTOS_DATA.length;
    const item = PHOTOS_DATA[safeIdx];
    const caption = FINALE_CAPTIONS[index % FINALE_CAPTIONS.length];

    finalePhoto.classList.add("fading");
    finalePlaceholder.classList.add("fading");
    finaleCaption.classList.add("fading");

    setTimeout(() => {
      finalePhoto.onerror = () => {
        finalePhoto.style.display = "none";
        finalePlaceholder.classList.remove("hidden");
        finalePlaceholder.classList.remove("fading");
        finaleNum.textContent = safeIdx + 1;
        if (finalePath) finalePath.textContent = item.photo;
      };
      finalePhoto.onload = () => {
        finalePlaceholder.classList.add("hidden");
        finalePhoto.style.display = "block";
        finalePhoto.classList.remove("fading");
      };

      finalePhoto.src = item.photo;
      finaleCaption.textContent = caption;
      finaleCaption.classList.remove("fading");

      // Denyut lembut sinkron ritme lagu (~68 BPM)
      finaleHeartWrap.classList.add("beat");
      setTimeout(() => {
        finaleHeartWrap.classList.remove("beat");
      }, 420);
    }, 380);
  }

  // Beri jeda sejenak agar kembang api & tulisan "2027" bersinar dulu, lalu foto hati muncul rapi
  setTimeout(() => {
    renderFinaleSlide(photoIdx++);
    finalePhotoStage.classList.add("visible");
    finaleControls.classList.remove("hidden");

    clearInterval(finaleTimer);
    finaleTimer = setInterval(() => {
      renderFinaleSlide(photoIdx++);
    }, 2800);
  }, 900);
}

replayBtn.addEventListener("click", () => {
  window.location.reload();
});

// =====================================================
// Builders for Polaroids
// =====================================================
function buildScatteredPolaroids() {
  scatteredPolaroids.innerHTML = "";
  scatteredPolaroids.style.opacity = "1";

  const positions = [
    { top: "6%", left: "4%" }, { top: "4%", left: "22%" },
    { top: "6%", right: "22%" }, { top: "8%", right: "4%" },
    { top: "36%", left: "2%" }, { top: "38%", right: "3%" },
    { bottom: "16%", left: "4%" }, { bottom: "10%", left: "20%" },
    { bottom: "12%", right: "20%" }, { bottom: "18%", right: "4%" },
    { top: "64%", left: "10%" }, { top: "62%", right: "10%" }
  ];

  PHOTOS_DATA.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = "scattered-polaroid";
    card.style.setProperty("--rot", item.rot);
    Object.assign(card.style, positions[i]);

    const img = document.createElement("img");
    img.src = item.photo;
    img.alt = `Foto ${item.label}`;
    img.onerror = () => {
      img.replaceWith(createMiniPlaceholder(`Foto ${item.label}`));
    };

    card.appendChild(img);
    scatteredPolaroids.appendChild(card);

    setTimeout(() => card.classList.add("show"), i * 160);
  });
}

function createMiniPlaceholder(label) {
  const div = document.createElement("div");
  div.className = "mini-ph";
  div.textContent = label;
  return div;
}

function buildMonthlyTrack() {
  polaroidTrack.innerHTML = "";
  PHOTOS_DATA.forEach((item) => {
    const card = document.createElement("div");
    card.className = `month-polaroid ${item.theme}`;

    const img = document.createElement("img");
    img.src = item.photo;
    img.alt = `Foto ${item.label}`;
    img.onerror = () => {
      const ph = document.createElement("div");
      ph.className = "month-ph";
      ph.textContent = `Foto ${item.label}`;
      img.replaceWith(ph);
    };

    const label = document.createElement("p");
    label.className = "month-label";
    label.textContent = item.label;

    card.appendChild(img);
    card.appendChild(label);
    polaroidTrack.appendChild(card);
  });
}

// =====================================================
// Canvas: Stars + Skyline + Water Reflection + Fireworks + Particle Text
// =====================================================
const canvas = document.getElementById("scene-canvas");
const ctx = canvas.getContext("2d");

let stars = [];
let buildings = [];
let fireworks = [];
let sparks = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  generateStars();
  generateSkyline();
  if (particleTextMode) {
    setParticleText(particleTextMode, particleFontSize, particleCenterYRatio);
  }
}
window.addEventListener("resize", resizeCanvas);

function generateStars() {
  stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.78,
      r: Math.random() * 1.5 + 0.4,
      a: Math.random() * 0.7 + 0.2,
      d: (Math.random() * 0.015 + 0.004) * (Math.random() < 0.5 ? 1 : -1)
    });
  }
}

function generateSkyline() {
  buildings = [];
  let x = 0;
  const horizonY = canvas.height * 0.84;
  while (x < canvas.width) {
    const w = Math.random() * 28 + 18;
    const h = Math.random() * 95 + 32;
    const windows = [];
    for (let wy = horizonY - h + 8; wy < horizonY - 6; wy += 9) {
      for (let wx = x + 4; wx < x + w - 4; wx += 7) {
        if (Math.random() < 0.48) {
          windows.push({ x: wx, y: wy, c: Math.random() < 0.7 ? "#ffd966" : "#fff4d2" });
        }
      }
    }
    buildings.push({ x, w, h, windows });
    x += w + 2;
  }
}

function setParticleText(text, fontSize, centerYRatio = 0.44) {
  particleTextMode = text;
  particleFontSize = fontSize;
  particleCenterYRatio = centerYRatio;
  particlePoints = [];
  const off = document.createElement("canvas");
  off.width = canvas.width;
  off.height = canvas.height;
  const octx = off.getContext("2d");

  const maxWidthRatio = text === "2027" ? 0.23 : 0.22;
  const scaledSize = Math.max(46, Math.min(fontSize, canvas.width * maxWidthRatio, canvas.height * 0.24));
  octx.fillStyle = "#fff";
  octx.font = `bold ${scaledSize}px "Cormorant Garamond", serif`;
  octx.textAlign = "center";
  octx.textBaseline = "middle";

  const lines = text.split("\n");
  const startY = canvas.height * centerYRatio - ((lines.length - 1) * scaledSize * 0.9) / 2;
  lines.forEach((line, i) => {
    octx.fillText(line, canvas.width / 2, startY + i * scaledSize * 0.95);
  });

  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const step = canvas.width < 600 ? 4 : 5;
  const colors = ["#ffd966", "#fff4d2", "#d4af37", "#9ec5ff"];

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const alpha = data[(y * off.width + x) * 4 + 3];
      if (alpha > 140) {
        particlePoints.push({
          x,
          y,
          c: colors[Math.floor(Math.random() * colors.length)],
          r: Math.random() * 1.7 + 0.9
        });
      }
    }
  }
}

function createFirework() {
  fireworks.push({
    x: Math.random() * canvas.width * 0.84 + canvas.width * 0.08,
    y: canvas.height * 0.82,
    ty: Math.random() * canvas.height * 0.42 + canvas.height * 0.08,
    vy: -(Math.random() * 4 + 6.5)
  });
}

function launchBurst(n) {
  for (let i = 0; i < n; i++) setTimeout(createFirework, i * 260);
}

function explode(x, y) {
  const colors = ["#ffd966", "#fff4d2", "#d4af37", "#8fb8ff", "#ffffff"];
  for (let i = 0; i < 46; i++) {
    const a = (Math.PI * 2 * i) / 46 + Math.random() * 0.12;
    const sp = Math.random() * 4 + 1.4;
    sparks.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      alpha: 1,
      decay: Math.random() * 0.018 + 0.012,
      color: colors[Math.floor(Math.random() * colors.length)],
      r: Math.random() * 2 + 1
    });
  }
}

function drawSkylineAndWater() {
  const horizonY = canvas.height * 0.84;

  // Water base
  const waterGrad = ctx.createLinearGradient(0, horizonY, 0, canvas.height);
  waterGrad.addColorStop(0, "#091533");
  waterGrad.addColorStop(1, "#02050f");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, horizonY, canvas.width, canvas.height - horizonY);

  // Buildings + glowing windows + water reflections
  buildings.forEach((b) => {
    ctx.fillStyle = "#040917";
    ctx.fillRect(b.x, horizonY - b.h, b.w, b.h);

    b.windows.forEach((win) => {
      ctx.fillStyle = win.c;
      ctx.fillRect(win.x, win.y, 3, 4);

      // Shimmering reflection in water
      const dist = horizonY - win.y;
      const refY = horizonY + dist * 0.55;
      if (refY < canvas.height) {
        ctx.globalAlpha = 0.28;
        ctx.fillRect(win.x + (Math.random() - 0.5) * 2, refY, 3, 3);
        ctx.globalAlpha = 1;
      }
    });
  });
}

function animateCanvas() {
  ctx.fillStyle = "rgba(3, 7, 20, 0.24)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Stars
  stars.forEach((s) => {
    s.a += s.d;
    if (s.a > 0.95 || s.a < 0.15) s.d *= -1;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 244, 210, ${s.a})`;
    ctx.fill();
  });

  // Fireworks
  if (fireworksActive && Math.random() < 0.045) createFirework();

  for (let i = fireworks.length - 1; i >= 0; i--) {
    const fw = fireworks[i];
    fw.y += fw.vy;
    ctx.beginPath();
    ctx.arc(fw.x, fw.y, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd966";
    ctx.fill();
    if (fw.y <= fw.ty) {
      explode(fw.x, fw.y);
      fireworks.splice(i, 1);
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const sp = sparks[i];
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.vy += 0.045;
    sp.alpha -= sp.decay;
    if (sp.alpha <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fillStyle = sp.color;
    ctx.globalAlpha = sp.alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Particle Text (5..1, Happy New Year, 2027)
  if (particlePoints.length > 0) {
    particlePoints.forEach((p) => {
      const jitterX = (Math.random() - 0.5) * 1.2;
      const jitterY = (Math.random() - 0.5) * 1.2;
      ctx.beginPath();
      ctx.arc(p.x + jitterX, p.y + jitterY, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c;
      ctx.fill();
    });
  }

  drawSkylineAndWater();

  // Pantulan lembut di atas air untuk tulisan partikel "2027" dan "Happy New Year 2027"
  if (particlePoints.length > 0 && particleTextMode && particleTextMode.includes("2027")) {
    const horizonY = canvas.height * 0.84;
    ctx.save();
    ctx.globalAlpha = 0.24;
    particlePoints.forEach((p) => {
      if (Math.random() < 0.4) {
        const refY = horizonY + (horizonY - p.y) * 0.34;
        if (refY > horizonY + 2 && refY < canvas.height - 4) {
          ctx.fillStyle = p.c;
          ctx.fillRect(p.x + (Math.random() - 0.5) * 3.5, refY, p.r * 1.5, 1.5);
        }
      }
    });
    ctx.restore();
  }
  requestAnimationFrame(animateCanvas);
}

resizeCanvas();
animateCanvas();

// Langsung mulai countdown & musik begitu halaman dibuka
playBackgroundMusic();
showScene(null);
runCountdownSequence();
