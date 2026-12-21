const SPREADSHEET_ID = "1EAhqfiXyRoUx7cm1Jz5k-hz8gCoKrwYxl5Qr9upNM6U";
const SHEET_NAME = "Confirmações";
const START_ROW = 6;
const HEADER_ROW = 5;
const TIMEZONE = "America/Fortaleza";
const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 100;
const MAX_BODY_LENGTH = 2048;
const IDEMPOTENCY_TTL_SECONDS = 21600; // 6 horas

/**
 * Verifica se o Web App está publicado e respondendo.
 * Não expõe dados da planilha.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    message: "Endpoint RSVP MANU 3.0 ativo."
  });
}

/**
 * Recebe uma confirmação enviada pelo formulário do site.
 * O navegador envia JSON com Content-Type text/plain para evitar preflight CORS.
 */
function doPost(e) {
  let lock = null;

  try {
    const payload = parsePayload(e);

    // Honeypot: visitantes reais deixam este campo vazio.
    if (String(payload.website || "").trim() !== "") {
      return jsonResponse({ ok: false, error: "Requisição inválida." });
    }

    const validation = validateName(payload.nome);
    if (!validation.ok) {
      return jsonResponse({ ok: false, error: validation.error });
    }

    const submissionId = getSubmissionId(payload.submissionId);
    const cache = CacheService.getScriptCache();
    const cacheKey = "rsvp_" + submissionId;

    // Serializa as gravações para evitar IDs e linhas duplicadas em envios simultâneos.
    lock = LockService.getScriptLock();
    lock.waitLock(10000);

    // Se o navegador perdeu a resposta depois da gravação, repetir a mesma
    // solicitação retorna o resultado anterior em vez de inserir outra linha.
    const cachedResult = cache.get(cacheKey);
    if (cachedResult) {
      return jsonResponse(JSON.parse(cachedResult));
    }

    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheetByName(SHEET_NAME);

    if (!sheet) {
      return jsonResponse({
        ok: false,
        error: "A aba de confirmações não foi encontrada."
      });
    }

    validateHeaders(sheet);

    const next = getNextRowAndId(sheet);
    if (next.row > sheet.getMaxRows()) {
      sheet.insertRowsAfter(sheet.getMaxRows(), next.row - sheet.getMaxRows());
    }

    const now = new Date();
    const dateText = Utilities.formatDate(now, TIMEZONE, "dd/MM/yyyy");
    const timeText = Utilities.formatDate(now, TIMEZONE, "HH:mm");
    const safeName = protectFormulaInjection(validation.name);

    // B: ID | C: nome | D: data | E: horário
    sheet.getRange(next.row, 2, 1, 4).setValues([[
      next.id,
      safeName,
      dateText,
      timeText
    ]]);

    // G3 é a célula superior esquerda da área mesclada G3:H3.
    sheet.getRange("G3").setFormula("=COUNTA(C6:C)");

    SpreadsheetApp.flush();

    const result = {
      ok: true,
      message: "Presença confirmada com sucesso.",
      data: {
        id: next.id,
        nome: validation.name,
        data: dateText,
        horario: timeText
      }
    };

    cache.put(cacheKey, JSON.stringify(result), IDEMPOTENCY_TTL_SECONDS);
    return jsonResponse(result);

  } catch (error) {
    console.error("Erro no endpoint RSVP: " + (error && error.stack ? error.stack : error));

    return jsonResponse({
      ok: false,
      error: "Não foi possível registrar sua confirmação agora. Tente novamente em instantes."
    });

  } finally {
    if (lock && lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

/**
 * Interpreta o JSON enviado pelo navegador.
 */
function parsePayload(e) {
  if (!e) return {};

  const raw = e.postData && e.postData.contents
    ? String(e.postData.contents).trim()
    : "";

  if (raw) {
    if (raw.length > MAX_BODY_LENGTH) {
      throw new Error("Corpo da requisição excede o limite permitido.");
    }

    if (raw.charAt(0) === "{") {
      try {
        return JSON.parse(raw);
      } catch (error) {
        return {};
      }
    }
  }

  return e.parameter || {};
}

/**
 * Normaliza e valida o nome sem cortar silenciosamente o conteúdo.
 */
function validateName(rawName) {
  if (typeof rawName !== "string") {
    return { ok: false, error: "Informe seu nome para confirmar." };
  }

  const name = rawName
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, " ")
    .trim()
    .replace(/\s+/g, " ");

  if (name.length < MIN_NAME_LENGTH) {
    return { ok: false, error: "Informe um nome com pelo menos 2 caracteres." };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return { ok: false, error: "O nome deve ter até 100 caracteres." };
  }

  return { ok: true, name: name };
}

/**
 * Garante uma chave curta e segura para deduplicação temporária.
 */
function getSubmissionId(rawId) {
  const value = typeof rawId === "string" ? rawId.trim() : "";

  if (/^[A-Za-z0-9_-]{12,80}$/.test(value)) {
    return value;
  }

  return Utilities.getUuid();
}

/**
 * Impede que nomes iniciados por operadores sejam interpretados como fórmulas.
 */
function protectFormulaInjection(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

/**
 * Confere se a planilha tem os cabeçalhos esperados antes de gravar.
 */
function validateHeaders(sheet) {
  const expected = [
    "ID",
    "Nome do convidado",
    "Data da confirmação",
    "Horário da confirmação"
  ];

  const actual = sheet.getRange(HEADER_ROW, 2, 1, 4).getDisplayValues()[0]
    .map(function (value) { return String(value).trim(); });

  for (let i = 0; i < expected.length; i++) {
    if (actual[i] !== expected[i]) {
      throw new Error("Os cabeçalhos da planilha não correspondem à estrutura esperada.");
    }
  }
}

/**
 * Encontra a próxima linha após o último registro e calcula o maior ID + 1.
 */
function getNextRowAndId(sheet) {
  const lastRow = sheet.getLastRow();

  if (lastRow < START_ROW) {
    return { row: START_ROW, id: 1 };
  }

  const rowCount = lastRow - START_ROW + 1;
  const values = sheet.getRange(START_ROW, 2, rowCount, 4).getValues();

  let lastUsedOffset = -1;
  let maxId = 0;

  values.forEach(function (row, index) {
    const hasContent = row.some(function (value) {
      return value !== "" && value !== null;
    });

    if (hasContent) {
      lastUsedOffset = index;
    }

    const numericId = Number(row[0]);
    if (Number.isSafeInteger(numericId) && numericId > maxId) {
      maxId = numericId;
    }
  });

  return {
    row: START_ROW + lastUsedOffset + 1,
    id: maxId + 1
  };
}

/**
 * Padroniza as respostas em JSON.
 */
function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
