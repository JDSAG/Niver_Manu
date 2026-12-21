import { CONFIG } from "./config.js";

const SUCCESS_MESSAGE =
  "Presença confirmada! Obrigada por confirmar! Estamos te esperando para celebrar os 30 anos da Manu. A bagaceira vai ser boa! 💜🦋";

const ORIGINAL_BUTTON_HTML =
  'CONFIRMAR PRESENÇA <span aria-hidden="true">♡</span>';

export function initRsvp() {
  const form = document.querySelector("#rsvp-form");
  const nameInput = document.querySelector("#guest-name");
  const honeypotInput = document.querySelector("#website");
  const submitButton = document.querySelector("#rsvp-submit");
  const message = document.querySelector("#rsvp-message");

  if (!form || !nameInput || !submitButton || !message) return;

  let pendingSubmissionId = null;
  let pendingName = "";
  let isConfirmed = false;

  function setMessage(text, type = "") {
    message.textContent = text;
    message.classList.toggle("form-message--error", type === "error");
    message.classList.toggle("form-message--success", type === "success");
  }

  function createSubmissionId() {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }

    if (globalThis.crypto?.getRandomValues) {
      const bytes = new Uint8Array(16);
      globalThis.crypto.getRandomValues(bytes);
      return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    }

    return Date.now() + "-" + Math.random().toString(36).slice(2);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isConfirmed) return;

    const name = pendingSubmissionId
      ? pendingName
      : nameInput.value.trim().replace(/\s+/g, " ");

    if (name.length < 2 || name.length > 100) {
      setMessage("Informe um nome entre 2 e 100 caracteres.", "error");
      nameInput.focus();
      return;
    }

    if (!CONFIG.APPS_SCRIPT_URL || !CONFIG.APPS_SCRIPT_URL.endsWith("/exec")) {
      setMessage("A confirmação online ainda está sendo configurada. Tente novamente em breve.", "error");
      return;
    }

    if (!pendingSubmissionId) {
      pendingSubmissionId = createSubmissionId();
      pendingName = name;
    }

    submitButton.disabled = true;
    submitButton.textContent = "ENVIANDO...";
    nameInput.disabled = true;
    setMessage("Enviando sua confirmação...");

    try {
      const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        redirect: "follow",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          nome: pendingName,
          website: honeypotInput ? honeypotInput.value : "",
          submissionId: pendingSubmissionId,
        }),
      });

      if (!response.ok) {
        throw new Error("O servidor não retornou uma resposta válida.");
      }

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("Não foi possível interpretar a resposta do servidor.");
      }

      if (!result || result.ok !== true) {
        pendingSubmissionId = null;
        pendingName = "";
        nameInput.disabled = false;
        nameInput.focus();
        setMessage(
          result?.error || "Não foi possível confirmar sua presença. Confira os dados e tente novamente.",
          "error"
        );
        return;
      }

      isConfirmed = true;
      pendingSubmissionId = null;
      pendingName = "";
      form.reset();
      nameInput.disabled = true;
      submitButton.disabled = true;
      submitButton.textContent = "PRESENÇA CONFIRMADA";
      setMessage(SUCCESS_MESSAGE, "success");
    } catch (error) {
      console.error("Falha ao enviar confirmação de presença:", error);

      // Mantém o mesmo identificador para que uma nova tentativa não crie
      // uma segunda linha caso a primeira requisição já tenha sido gravada.
      nameInput.disabled = true;
      submitButton.disabled = false;
      submitButton.textContent = "TENTAR NOVAMENTE";
      setMessage(
        "Não consegui verificar a resposta do servidor. Toque em “Tentar novamente”; a mesma solicitação será reutilizada para evitar uma confirmação duplicada.",
        "error"
      );
    } finally {
      if (!isConfirmed && !pendingSubmissionId) {
        nameInput.disabled = false;
        submitButton.disabled = false;
        submitButton.innerHTML = ORIGINAL_BUTTON_HTML;
      }
    }
  });
}
