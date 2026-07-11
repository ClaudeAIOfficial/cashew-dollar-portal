(() => {
  const portal = document.querySelector("#portal");
  const stage = document.querySelector("#cashew-stage");
  const site = document.querySelector("#site");
  const toast = document.querySelector("#toast");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heroObject = document.querySelector(".hero-object");

  let entered = false;
  let startY = 0;

  document.body.classList.add("portal-open");

  const finishEntry = () => {
    portal.classList.add("is-gone");
    site.classList.add("is-visible");
    site.setAttribute("aria-hidden", "false");
    document.body.classList.remove("portal-open");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const enterSite = () => {
    if (entered) return;
    entered = true;

    portal.classList.add("entering");
    stage.classList.add("entering");

    if (reduceMotion) {
      finishEntry();
      return;
    }

    window.setTimeout(() => {
      site.classList.add("is-visible");
      site.setAttribute("aria-hidden", "false");
    }, 340);

    window.setTimeout(finishEntry, 1100);
  };

  const triggerFromScroll = (direction) => {
    if (entered) return;
    if (direction > 0) {
      enterSite();
    }
  };

  window.addEventListener("wheel", (event) => {
    if (!entered) {
      event.preventDefault();
      triggerFromScroll(event.deltaY);
    }
  }, { passive: false });

  portal.addEventListener("click", () => enterSite());

  portal.addEventListener("touchstart", (event) => {
    startY = event.touches[0].clientY;
  }, { passive: true });

  portal.addEventListener("touchmove", (event) => {
    const currentY = event.touches[0].clientY;
    const delta = startY - currentY;
    if (!entered && Math.abs(delta) > 12) {
      event.preventDefault();
      triggerFromScroll(delta);
    }
  }, { passive: false });

  window.addEventListener("keydown", (event) => {
    if (entered) return;
    if (["ArrowDown", "PageDown", " ", "Enter"].includes(event.key)) {
      event.preventDefault();
      enterSite();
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
    const x = (event.clientX / window.innerWidth - 0.5) * 14;
    const y = (event.clientY / window.innerHeight - 0.5) * 12;
    heroObject.style.transform = `translateY(calc(-47% + ${y}px)) translateX(${x}px) rotate(-5deg)`;
  });
})();
