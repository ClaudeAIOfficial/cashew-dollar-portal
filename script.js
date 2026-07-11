(() => {
  const portal = document.querySelector("#portal");
  const stage = document.querySelector("#cashew-stage");
  const glow = document.querySelector("#portal-glow");
  const site = document.querySelector("#site");
  const toast = document.querySelector("#toast");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heroObject = document.querySelector(".hero-object");

  let targetProgress = 0;
  let currentProgress = 0;
  let entered = false;
  let touchY = 0;
  let rafId = null;

  document.body.classList.add("portal-open");

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  function render() {
    currentProgress += (targetProgress - currentProgress) * 0.105;

    const p = clamp(currentProgress, 0, 1);
    const eased = ease(p);

    // Smooth, user-controlled camera push into the floating cashew.
    const scale = 1 + eased * 10.8;
    const rotate = -2 + eased * 8;
    const lift = -eased * 3.5;
    const opacity = clamp(1 - Math.max(0, p - 0.76) / 0.24, 0, 1);
    const blur = Math.max(0, (p - 0.82) * 22);

    stage.style.transform =
      `translate3d(0, ${lift}vh, 0) scale(${scale}) rotate(${rotate}deg)`;
    stage.style.opacity = opacity;
    stage.style.filter = `blur(${blur}px)`;

    glow.style.opacity = clamp(0.55 + p * 0.9, 0, 1);
    glow.style.transform = `scale(${1 + p * 2.5})`;

    portal.style.setProperty("--portal-progress", p.toFixed(4));

    if (p >= 0.985 && !entered) {
      entered = true;
      site.classList.add("is-visible");
      site.setAttribute("aria-hidden", "false");
      document.body.classList.remove("portal-open");

      window.setTimeout(() => {
        portal.classList.add("is-gone");
        window.scrollTo({ top: 0, behavior: "auto" });
      }, reduceMotion ? 0 : 170);
    }

    if (!entered && Math.abs(targetProgress - currentProgress) > 0.0005) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  function setProgress(next) {
    if (entered) return;
    targetProgress = clamp(next, 0, 1);

    if (reduceMotion && targetProgress > 0.2) {
      targetProgress = 1;
      currentProgress = 1;
    }

    if (!rafId) rafId = requestAnimationFrame(render);
  }

  function advance(delta) {
    setProgress(targetProgress + delta);
  }

  window.addEventListener("wheel", (event) => {
    if (entered) return;
    event.preventDefault();

    // Trackpads get smaller increments; mouse wheels still feel controlled.
    const normalized = clamp(event.deltaY / 850, -0.09, 0.13);
    advance(normalized);
  }, { passive: false });

  portal.addEventListener("click", () => {
    if (!entered) advance(0.11);
  });

  portal.addEventListener("touchstart", (event) => {
    touchY = event.touches[0].clientY;
  }, { passive: true });

  portal.addEventListener("touchmove", (event) => {
    if (entered) return;
    event.preventDefault();

    const nextY = event.touches[0].clientY;
    const delta = touchY - nextY;
    touchY = nextY;

    advance(delta / 900);
  }, { passive: false });

  portal.addEventListener("touchend", () => {
    if (targetProgress > 0.9) setProgress(1);
  });

  window.addEventListener("keydown", (event) => {
    if (entered) return;

    if (["ArrowDown", "PageDown", " ", "Enter"].includes(event.key)) {
      event.preventDefault();
      advance(0.13);
    }

    if (["ArrowUp", "PageUp", "Escape"].includes(event.key)) {
      event.preventDefault();
      advance(-0.13);
    }
  });

  const showToast = (message = "COPIED") => {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 1600);
  };

  const copyContract = async (button) => {
    const ca = button.dataset.ca || "PASTE_CONTRACT_ADDRESS";
    try {
      await navigator.clipboard.writeText(ca);
      showToast("CONTRACT COPIED");
    } catch {
      showToast("COPY FAILED");
    }
  };

  document.querySelectorAll("[data-ca]").forEach((button) => {
    button.addEventListener("click", () => copyContract(button));
  });

  window.addEventListener("mousemove", (event) => {
    if (!heroObject || window.innerWidth < 900 || reduceMotion) return;
    const x = (event.clientX / window.innerWidth - 0.5) * 15;
    const y = (event.clientY / window.innerHeight - 0.5) * 12;
    heroObject.style.transform =
      `translateY(calc(-47% + ${y}px)) translateX(${x}px) rotate(-5deg)`;
  });

  render();
})();
