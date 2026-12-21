export function initMemories() {
  const stage = document.querySelector("#memory-stage");
  const button = document.querySelector("#develop-memory");

  if (!stage || !button) return;

  button.addEventListener("click", () => {
    if (stage.classList.contains("is-developed")) return;

    button.disabled = true;
    button.textContent = "REVELANDO A LEMBRANÇA...";

    stage.classList.add("is-flashing");

    window.setTimeout(() => {
      stage.classList.add("is-developed");
      stage.classList.remove("is-flashing");
      button.textContent = "LEMBRANÇA REVELADA ✧";
      button.disabled = false;
    }, 420);
  });
}
