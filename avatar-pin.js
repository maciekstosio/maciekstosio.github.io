(function () {
  const root = document.documentElement;
  const avatar = document.querySelector(".avatar");
  const handle = document.querySelector(".handle");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!avatar || !handle) return;

  const PIN_TOP = 18;
  const PINNED_SIZE = 36;
  const PIN_GAP = 8;
  const HANDLE_SCALE = 0.82;

  let layout = null;
  let ticking = false;

  function progress(y, from, to) {
    const t = Math.min(1, Math.max(0, (y - from) / (to - from)));
    return t * t * (3 - 2 * t);
  }

  // Reads the resting layout once. Scrolling only sets transforms after this.
  function measure() {
    root.classList.remove("pins");
    avatar.style.transform = "";
    handle.style.transform = "";
    root.style.setProperty("--pin-progress", "0");
    layout = null;

    if (motion.matches) return;

    const a = avatar.getBoundingClientRect();
    const h = handle.getBoundingClientRect();
    const handleTop = PIN_TOP + (PINNED_SIZE - h.height) / 2;
    const shrinkEnd = a.top + window.scrollY - PIN_TOP;
    const pinEnd = h.top + window.scrollY - handleTop;

    // Too little to scroll: the header would stop halfway, so leave it alone.
    if (root.scrollHeight - window.innerHeight < pinEnd) return;

    const handleWidth = h.width * HANDLE_SCALE;
    const group = PINNED_SIZE + PIN_GAP + handleWidth;

    layout = {
      shrinkEnd: shrinkEnd,
      // The handle must be clear of the avatar before it rises to its level.
      shiftEnd: h.top + window.scrollY - (PIN_TOP + PINNED_SIZE),
      scale: PINNED_SIZE / a.width,
      avatarX: (PINNED_SIZE - group) / 2,
      handleX: (group - handleWidth) / 2,
    };
    root.style.setProperty("--handle-top", handleTop + "px");
    root.classList.add("pins");
  }

  function update() {
    if (!layout) return;
    const y = window.scrollY;
    const shrink = progress(y, 0, layout.shrinkEnd);
    const shift = progress(y, layout.shrinkEnd * 0.5, layout.shiftEnd);
    const size = 1 + (layout.scale - 1) * shrink;
    const text = 1 + (HANDLE_SCALE - 1) * shift;

    avatar.style.transform = "translateX(" + layout.avatarX * shift + "px) scale(" + size + ")";
    handle.style.transform = "translateX(" + layout.handleX * shift + "px) scale(" + text + ")";
    root.style.setProperty("--pin-progress", String(shift));
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      update();
    });
  }

  function refresh() {
    measure();
    update();
  }

  refresh();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", refresh);
  window.addEventListener("load", refresh);
  motion.addEventListener("change", refresh);
  if (document.fonts) document.fonts.ready.then(refresh);
})();
