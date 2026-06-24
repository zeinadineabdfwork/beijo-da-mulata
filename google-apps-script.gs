/**
 * BEIJO DA MUATA — Backend gratuito usando Google Apps Script + Google Sheets
 * ============================================================================
 * Versão 2 — usada pelo Painel Admin (admin-v2).
 *
 * Este script transforma uma Google Sheet num "banco de dados" simples e
 * gratuito. Ele:
 *   - Recebe novas publicações (POST acao="criar") e grava numa aba
 *   - Remove publicações (POST acao="remover")
 *   - Devolve todas as publicações organizadas por secção (GET), em JSON
 *
 * COMO INSTALAR:
 *   1. Crie uma Google Sheet nova (ou reutilize a que já tem)
 *   2. Vá em Extensões > Apps Script
 *   3. Apague o conteúdo do ficheiro "Code.gs" e cole TODO este ficheiro
 *   4. Clique em "Implantar" > "Gerir implantações" > ✎ (editar) > Nova versão > Implantar
 *      (ou "Nova implantação" se for a primeira vez — tipo "Aplicação Web",
 *      Executar como "Eu", Quem tem acesso "Qualquer pessoa")
 *   5. Copie a URL e cole em js/config.js (API_URL) — tanto no site público
 *      quanto neste painel admin.
 */

const SHEET_NAME = 'posts';
const VALID_SECTIONS = ['espetaculos', 'promocoes', 'destaques', 'convidados', 'galeria'];

// Todas as colunas possíveis (a união de campos de todas as secções)
const COLUMNS = [
  'id', 'secao', 'criadoEm', 'imagem',
  'title', 'name', 'tag', 'cat', 'date', 'price', 'discount', 'valid',
  'role', 'desc', 'bio', 'caption'
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(COLUMNS);
  }
  return sheet;
}

// GET — devolve todas as publicações agrupadas por secção
function doGet(e) {
  const sheet = getSheet_();
  const rows = sheet.getDataRange().getValues();
  const headers = rows.shift();

  const result = {};
  VALID_SECTIONS.forEach(s => result[s] = []);

  rows.forEach(row => {
    const item = {};
    headers.forEach((h, i) => {
      if (row[i] !== '' && row[i] !== undefined) item[h] = row[i];
    });
    if (VALID_SECTIONS.includes(item.secao)) {
      result[item.secao].push(item);
    }
  });

  VALID_SECTIONS.forEach(s => {
    result[s].sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
  });

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// POST — cria ou remove uma publicação
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const acao = data.acao || 'criar';

    if (acao === 'remover') {
      return handleRemover_(data);
    }
    return handleCriar_(data);

  } catch (err) {
    return jsonOut_({ ok: false, error: 'Erro ao processar: ' + err.message });
  }
}

function handleCriar_(data) {
  if (!VALID_SECTIONS.includes(data.secao)) {
    return jsonOut_({ ok: false, error: 'Secção inválida.' });
  }

  const sheet = getSheet_();
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const id = data.id || Utilities.getUuid();
  const criadoEm = data.criadoEm || new Date().toISOString();

  const row = headers.map(h => {
    if (h === 'id') return id;
    if (h === 'criadoEm') return criadoEm;
    return data[h] !== undefined ? data[h] : '';
  });

  sheet.appendRow(row);

  return jsonOut_({ ok: true, id });
}

function handleRemover_(data) {
  if (!data.id || !VALID_SECTIONS.includes(data.secao)) {
    return jsonOut_({ ok: false, error: 'Dados inválidos para remoção.' });
  }

  const sheet = getSheet_();
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const idCol = headers.indexOf('id');
  const secaoCol = headers.indexOf('secao');

  for (let i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][idCol]) === String(data.id) && rows[i][secaoCol] === data.secao) {
      sheet.deleteRow(i + 1); // +1 porque getDataRange é 1-indexado e inclui o cabeçalho
      return jsonOut_({ ok: true });
    }
  }

  return jsonOut_({ ok: false, error: 'Item não encontrado.' });
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}