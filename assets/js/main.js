import { initEnvelope } from "./envelope.js";
import { initPresents } from "./presents.js";

function initApp() {
  initEnvelope();
  initPresents();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp, { once: true });
} else {
  initApp();
}
