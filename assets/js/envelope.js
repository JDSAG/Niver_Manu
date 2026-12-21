const OPEN_ANIMATION_MS = 1250;

export function initEnvelope() {
  const envelope = document.querySelector("#envelope");
  const sealButton = document.querySelector("#envelope-seal");
  const openButton = document.querySelector("#open-invite");
  const invitation = document.querySelector("#invitation");

  if (!envelope || !sealButton || !openButton || !invitation) return;

  let isOpening = false;

  function openInvite() {
    if (isOpening) return;
    isOpening = true;

    envelope.classList.add("is-opening");
    sealButton.disabled = true;
    openButton.disabled = true;
    openButton.textContent = "ABRINDO SEU CONVITE...";

    window.setTimeout(() => {
      invitation.hidden = false;
      invitation.classList.add("is-visible");
      openButton.textContent = "CONVITE ABERTO";
      invitation.scrollIntoView({ behavior: "smooth", block: "start" });
    }, OPEN_ANIMATION_MS);
  }

  sealButton.addEventListener("click", openInvite);
  openButton.addEventListener("click", openInvite);
}
