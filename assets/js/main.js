import { initEnvelope } from "./envelope.js";
import { initPresents } from "./presents.js";
import { initMemories } from "./memories.js";

function initApp() {
  initEnvelope();
  initPresents();
  initMemories();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp, { once: true });
} else {
  initApp();
}
