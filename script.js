
(() => {
  const pages = [...document.querySelectorAll(".page")];
  const canvas = document.querySelector(".confetti");
  const ctx = canvas.getContext("2d");

  let particles = [];
  let raf = 0;
  let hasCelebratedOnLoad = false;

  // =================================
  // BIRTHDAY HEADING WIPE ANIMATION
  // =================================

  function replayWipe(selector, delay = 0) {
    const heading = document.querySelector(selector);

    if (!heading) return;

    heading.classList.remove("wipe-reveal");
    heading.style.animationDelay = "0s";

    // Force animation restart
    void heading.offsetWidth;

    heading.style.animationDelay = `${delay}s`;
    heading.classList.add("wipe-reveal");
  }

  function playPageOneWipe() {
    replayWipe(".main-birthday-heading", 0.2);
    replayWipe(".miss-riddhima-heading", 1.0);
  }

  // =================================
  // PAGE NAVIGATION
  // =================================

  
function showPage(index) {
  if (!pages[index]) return;

  // Activate the selected page
  pages.forEach((page, i) => {
    page.classList.toggle("active", i === index);
  });

  // Replay heading animations on Page 1
  if (index === 0) {
    playPageOneWipe();
  }

  const currentPage = pages[index];

  // PAGE 2 — RESTART ENTRANCE ANIMATIONS
  if (index === 1) {
    const photo12 = currentPage.querySelector(".photo-layer-12");

    currentPage.classList.remove("page-two-animate");
    photo12?.classList.remove("photo12-spin");

    // Force browser to reset the animation
    void currentPage.offsetWidth;

    // Listen for Photo 12's entrance to finish
    if (photo12) {
      photo12.addEventListener("animationend", function (event) {
        if (event.animationName === "pageTwoReveal") {
          photo12.classList.add("photo12-spin");
        }
      }, { once: true });
    }

    // Start Page 2 animations
    currentPage.classList.add("page-two-animate");
  }

  // Restart page artwork and button animations
  const artwork = currentPage.querySelector(".page-art");
  const buttons = currentPage.querySelectorAll(".hotspot");

  if (artwork) {
    artwork.style.animation = "none";
  }

  buttons.forEach(button => {
    button.style.animation = "none";
  });

  // Force browser to restart animations
  void currentPage.offsetWidth;

  if (artwork) {
    artwork.style.animation = "";
  }

  buttons.forEach(button => {
    button.style.animation = "";
  });
}

  // Play heading animation on initial opening
  playPageOneWipe();

  // =================================
  // NAVIGATION BUTTONS
  // =================================

  document.querySelector(".continue-one")?.addEventListener("click", () => {
    showPage(1);
  });

  document.querySelector(".continue-two")?.addEventListener("click", () => {
    showPage(2);
  });

  document.querySelector(".back-three")?.addEventListener("click", () => {
    showPage(0);
  });

  document.querySelector(".celebrate-button")?.addEventListener("click", celebrate);

  // =================================
  // CONFETTI CANVAS
  // =================================

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    return {
      width: rect.width,
      height: rect.height
    };
  }

  function burstFromBottom(side, width, height) {
    const palette = [
      "#071b3a",
      "#a9d8f5",
      "#dceeff",
      "#ffffff",
      "#c7c9d1",
      "#f3e8d2"
    ];

    const originX = side === "left" ? 8 : width - 8;
    const originY = height - 8;
    const count = 230;

    for (let i = 0; i < count; i++) {
      const angle = side === "left"
        ? (-78 + Math.random() * 66) * Math.PI / 180
        : (192 + Math.random() * 66) * Math.PI / 180;

      const speed = 3.0 + Math.random() * 8.0;

      particles.push({
        x: originX + (Math.random() - 0.5) * 8,
        y: originY + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.045 + Math.random() * 0.055,
        size: 2.4 + Math.random() * 5.8,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 115 + Math.random() * 55
      });
    }
  }

  function celebrate() {
    const { width, height } = resizeCanvas();

    // Add new bursts without removing existing particles
    burstFromBottom("left", width, height);
    burstFromBottom("right", width, height);

    cancelAnimationFrame(raf);

    function frame() {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      particles = particles.filter(p => p.life > 0);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.997;
        p.rotation += p.spin;
        p.life -= 1;

        ctx.save();

        ctx.globalAlpha = Math.min(1, p.life / 38);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        ctx.fillRect(
          -p.size / 2,
          -p.size / 2,
          p.size,
          p.size * 1.65
        );

        ctx.restore();
      }

      if (particles.length) {
        raf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      }
    }

    frame();
  }

  // =================================
  // AUTOMATIC CONFETTI ON FIRST LOAD
  // =================================

  window.addEventListener("load", () => {
    if (!hasCelebratedOnLoad) {
      hasCelebratedOnLoad = true;
      window.setTimeout(celebrate, 500);
    }
  }, { once: true });

  // Resize confetti canvas when window changes size
  window.addEventListener("resize", () => {
    if (canvas.width) {
      resizeCanvas();
    }
  });

})();

// =================================
// BIRTHDAY MUSIC CONTROLS
// =================================

const music = document.getElementById("birthday-music");
const musicButton = document.getElementById("music-toggle");
const musicPlayer = document.querySelector(".music-player");

musicButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();

      musicButton.textContent = "♫ Pause Music";
      musicPlayer.classList.add("playing");

    } catch (error) {
      console.error("Music could not play:", error);
      musicButton.textContent = "Retry Music";
    }

  } else {
    music.pause();

    musicButton.textContent = "♫ Play Music";
    musicPlayer.classList.remove("playing");
  }
});

music.addEventListener("ended", () => {
  musicButton.textContent = "♫ Play Music";
  musicPlayer.classList.remove("playing");
});
