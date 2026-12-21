export function initMemories() {
  const stage = document.querySelector("#memory-stage");
  const button = document.querySelector("#develop-memory");

  if (!stage || !button) return;

  button.addEventListener("click", () => {
    stage.classList.remove("is-developed", "is-flashing");
    void stage.offsetWidth;
    stage.classList.add("is-flashing");

    window.setTimeout(() => {
      stage.classList.add("is-developed");
      stage.classList.remove("is-flashing");
    }, 260);
  });
}
