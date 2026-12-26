(function () {
  const slot = document.querySelector(".avatar-slot");
  const avatar = document.querySelector(".avatar");
  const handleSlot = document.querySelector(".handle-slot");
  const handle = document.querySelector(".handle");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 640px)");

  if (!slot || !avatar || !handleSlot || !handle) return;

  const PIN_TOP = 18;
  const PINNED_SIZE = 36;
  const PIN_GAP = 8;

  let restTop = 0;
  let ticking = false;

  function restSize() {
    return mobile.matches ? 76 : 88;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function setProgress(value) {
    document.documentElement.style.setProperty("--pin-progress", String(value));
  }

  function clearInlineSize() {
    avatar.style.width = "";
    avatar.style.height = "";
    avatar.style.left = "";
    slot.style.width = "";
    slot.style.height = "";
    handle.style.left = "";
    handle.style.top = "";
  }

  function placePinnedPair() {
    const handleBox = handle.getBoundingClientRect();
    const groupWidth = PINNED_SIZE + PIN_GAP + handleBox.width;
    const left = Math.round((window.innerWidth - groupWidth) / 2);
    avatar.style.left = left + "px";
    handle.style.left = left + PINNED_SIZE + PIN_GAP + "px";
    handle.style.top = Math.round(PIN_TOP + (PINNED_SIZE - handleBox.height) / 2) + "px";
  }

  function setPinned(pinned) {
    avatar.classList.toggle("is-pinned", pinned);
    handle.classList.toggle("is-pinned", pinned);
  }

  function reset() {
    setPinned(false);
    clearInlineSize();
    handleSlot.style.height = "";
    setProgress(0);
  }

  function measure() {
    restTop = slot.getBoundingClientRect().top + window.scrollY;
    handleSlot.style.height = handle.getBoundingClientRect().height + "px";
  }

  function update() {
    if (motion.matches) {
      reset();
      return;
    }

    const rest = restSize();
    const pinAt = Math.max(1, restTop - PIN_TOP);
    const y = window.scrollY;
    const progress = Math.min(1, Math.max(0, y / pinAt));
    const eased = smoothstep(progress);
    const size = rest + (PINNED_SIZE - rest) * eased;
    const pinned = y >= pinAt;

    slot.style.width = size + "px";
    slot.style.height = size + "px";

    if (pinned) {
      setPinned(true);
      avatar.style.width = PINNED_SIZE + "px";
      avatar.style.height = PINNED_SIZE + "px";
      slot.style.width = PINNED_SIZE + "px";
      slot.style.height = PINNED_SIZE + "px";
      placePinnedPair();
      setProgress(1);
    } else {
      setPinned(false);
      avatar.style.left = "";
      handle.style.left = "";
      handle.style.top = "";
      avatar.style.width = size + "px";
      avatar.style.height = size + "px";
      setProgress(eased);
    }
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      update();
      ticking = false;
    });
  }

  function onResize() {
    reset();
    measure();
    update();
  }

  measure();
  update();

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", onResize);
  motion.addEventListener("change", onResize);
  mobile.addEventListener("change", onResize);
})();
