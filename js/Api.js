/* ============================================
   BEIJO DA MUATA — Camada de dados (Google Sheets + Cloudinary)
   ============================================
   Substitui o localStorage por um "banco de dados" real e gratuito:
   - As imagens são enviadas para o Cloudinary
   - Os dados (texto + link da imagem) são guardados numa Google Sheet,
     através de um Google Apps Script publicado como Web App.
*/

const SECTIONS = ['espetaculos', 'promocoes', 'destaques', 'convidados', 'galeria'];

// ---------- Estado de sincronização (badge no header) ----------
function setSyncStatus(state, label) {
  const badge = document.getElementById('syncBadge');
  if (!badge) return;
  badge.className = `sync-badge ${state}`;
  badge.innerHTML = `<span class="sync-dot"></span> ${label}`;
}

// ---------- Upload de imagem para o Cloudinary ----------
async function uploadImageToCloudinary(file) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CONFIG.CLOUDINARY_UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) throw new Error('Falha ao enviar imagem para o Cloudinary.');
  const data = await res.json();
  return data.secure_url;
}

// ---------- Leitura de todos os dados (GET) ----------
async function fetchAllData() {
  setSyncStatus('busy', 'A sincronizar…');
  try {
    const res = await fetch(CONFIG.API_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Resposta inválida do servidor (' + res.status + ')');
    const data = await res.json();
    setSyncStatus('ok', 'Sincronizado');
    return data;
  } catch (err) {
    console.error('[Beijo da Muata] Erro ao buscar dados:', err);
    setSyncStatus('off', 'Sem ligação');
    return null;
  }
}

// ---------- Gravar um novo item (POST) ----------
async function createItem(secao, payload) {
  setSyncStatus('busy', 'A guardar…');
  try {
    const res = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // evita preflight CORS no Apps Script
      body: JSON.stringify({ acao: 'criar', secao, ...payload, criadoEm: new Date().toISOString() })
    });
    if (!res.ok) throw new Error('Falha ao guardar (' + res.status + ')');
    const result = await res.json();
    if (!result.ok) throw new Error(result.error || 'Erro desconhecido ao guardar.');
    setSyncStatus('ok', 'Sincronizado');
    return result;
  } catch (err) {
    setSyncStatus('off', 'Falha ao guardar');
    throw err;
  }
}

// ---------- Remover um item (POST acao=remover) ----------
async function deleteItemRemote(secao, id) {
  setSyncStatus('busy', 'A remover…');
  try {
    const res = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ acao: 'remover', secao, id })
    });
    if (!res.ok) throw new Error('Falha ao remover (' + res.status + ')');
    const result = await res.json();
    if (!result.ok) throw new Error(result.error || 'Erro desconhecido ao remover.');
    setSyncStatus('ok', 'Sincronizado');
    return result;
  } catch (err) {
    setSyncStatus('off', 'Falha ao remover');
    throw err;
  }
}