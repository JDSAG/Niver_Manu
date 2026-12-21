import { initEnvelope } from "./envelope.js";
import { initPresents } from "./presents.js";
import { initRsvp } from "./rsvp.js";

function initApp() {
  initEnvelope();
  initPresents();
  initRsvp();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp, { once: true });
} else {
  initApp();
}
