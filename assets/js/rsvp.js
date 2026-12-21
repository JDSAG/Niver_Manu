import { CONFIG } from "./config.js";

export function initRsvp() {
  const form = document.querySelector("#rsvp-form");
  const nameInput = document.querySelector("#guest-name");
  const submitButton = document.querySelector("#rsvp-submit");
  const message = document.querySelector("#rsvp-message");

  if (!form || !nameInput || !submitButton || !message) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();

    if (!name) {
      message.textContent = "Digite seu nome para confirmar.";
      nameInput.focus();
      return;
    }

    if (!CONFIG.APPS_SCRIPT_URL) {
      message.textContent = "A confirmação online ainda está sendo configurada. Tente novamente em breve.";
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "ENVIANDO...";
    message.textContent = "";

    try {
      // O envio em modo no-cors evita o bloqueio de preflight do Apps Script.
      // A resposta fica opaca: o navegador confirma que a requisição foi enviada,
      // mas não permite ler a resposta do servidor para validar o registro na planilha.
      const body = new URLSearchParams({ name });

      await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body,
      });

      message.textContent = "Obrigada! Seu envio foi encaminhado. Estamos te esperando para celebrar os 30 anos da Manu. A bagaceira vai ser boa! 💜🦋";
      form.reset();
    } catch (error) {
      console.error("Falha ao enviar confirmação de presença:", error);
      message.textContent = "Não foi possível enviar sua confirmação agora. Tente novamente.";
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = 'CONFIRMAR PRESENÇA <span aria-hidden="true">♡</span>';
    }
  });
}
