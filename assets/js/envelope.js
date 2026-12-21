const OPEN_ANIMATION_MS = 1500;
const COVER_FADE_MS = 650;

export function initEnvelope() {
  const cover = document.querySelector("#cover-screen");
  const envelope = document.querySelector("#envelope");
  const sealButton = document.querySelector("#envelope-seal");
  const openButton = document.querySelector("#open-invite");
  const overlay = document.querySelector("#invite-overlay");
  const dialog = document.querySelector("#invite-dialog");
  const closeButton = document.querySelector("#close-invite");
  const menu = document.querySelector("#invite-menu");
  const panels = [...document.querySelectorAll("[data-panel]")];
  const menuButtons = [...document.querySelectorAll("[data-open-panel]")];
  const backButtons = [...document.querySelectorAll("[data-back-menu]")];
  const dialogScroll = document.querySelector(".dialog-scroll");

  if (
    !cover || !envelope || !sealButton || !openButton ||
    !overlay || !dialog || !menu || !closeButton
  ) return;

  let isOpening = false;
  let activePanel = null;
  let lastMenuButton = null;
  let coverTimer = null;

  function focusMenu() {
    const firstButton = menu.querySelector("[data-open-panel]");
    firstButton?.focus();
  }

  function showMenu() {
    panels.forEach((panel) => {
      panel.hidden = true;
    });

    menu.hidden = false;
    activePanel = null;
    dialogScroll?.scrollTo({ top: 0, behavior: "smooth" });

    if (lastMenuButton && document.contains(lastMenuButton)) {
      lastMenuButton.focus();
    } else {
      focusMenu();
    }
  }

  function openPanel(panelName, trigger) {
    const selectedPanel = panels.find((panel) => panel.dataset.panel === panelName);
    if (!selectedPanel) return;

    lastMenuButton = trigger || menuButtons.find((button) => button.dataset.openPanel === panelName) || null;
    menu.hidden = true;
    panels.forEach((panel) => {
      panel.hidden = panel !== selectedPanel;
    });

    activePanel = selectedPanel;
    dialogScroll?.scrollTo({ top: 0, behavior: "smooth" });

    window.requestAnimationFrame(() => {
      const heading = selectedPanel.querySelector("h2");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    });
  }

  function openInvite() {
    if (isOpening || !overlay.hidden) return;
    isOpening = true;

    lastMenuButton = null;
    envelope.classList.add("is-opening");
    sealButton.disabled = true;
    openButton.disabled = true;

    window.setTimeout(() => {
      cover.classList.add("is-dismissed");
      overlay.hidden = false;
      overlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("has-open-invite");
      showMenu();

      coverTimer = window.setTimeout(() => {
        cover.hidden = true;
      }, COVER_FADE_MS);
    }, OPEN_ANIMATION_MS);
  }

  function closeInvite() {
    window.clearTimeout(coverTimer);

    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("has-open-invite");

    cover.hidden = false;
    window.requestAnimationFrame(() => {
      cover.classList.remove("is-dismissed");
      envelope.classList.remove("is-opening");
      sealButton.disabled = false;
      openButton.disabled = false;
      isOpening = false;
      openButton.focus();
    });
  }

  menuButtons.forEach((button) => {
    button.addEventListener("click", () => {
      openPanel(button.dataset.openPanel, button);
    });
  });

  backButtons.forEach((button) => {
    button.addEventListener("click", showMenu);
  });

  sealButton.addEventListener("click", openInvite);
  openButton.addEventListener("click", openInvite);
  closeButton.addEventListener("click", closeInvite);

  document.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();

      if (activePanel) {
        showMenu();
      } else {
        closeInvite();
      }

      return;
    }

    if (event.key !== "Tab") return;

    const focusable = [...dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), summary'
    )].filter((element) => !element.closest("[hidden]"));

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}
