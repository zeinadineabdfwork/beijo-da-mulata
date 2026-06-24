/* ============================================
   BEIJO DA MUATA — Painel Admin (app.js)
   ============================================ */

let DB = { espetaculos: [], promocoes: [], destaques: [], convidados: [], galeria: [] };

/* ============================================
   LOGIN
   ============================================ */
const loginScreen   = document.getElementById('loginScreen');
const adminLayout    = document.getElementById('adminLayout');
const loginPassword  = document.getElementById('loginPassword');
const loginBtn       = document.getElementById('loginBtn');
const loginError     = document.getElementById('loginError');

function attemptLogin() {
  if (loginPassword.value === CONFIG.TEAM_PASSWORD) {
    sessionStorage.setItem('bdm_admin_unlocked', '1');
    showApp();
  } else {
    loginError.textContent = 'Senha incorrecta. Tente novamente.';
    loginPassword.value = '';
    loginPassword.focus();
  }
}

loginBtn.addEventListener('click', attemptLogin);
loginPassword.addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); });

function showApp() {
  loginScreen.style.display = 'none';
  adminLayout.style.display = 'grid';
  boot();
}

function logout() {
  sessionStorage.removeItem('bdm_admin_unlocked');
  location.reload();
}
document.getElementById('logoutBtn')?.addEventListener('click', logout);

/* ============================================
   HAMBÚRGUER MOBILE — versão corrigida
   ============================================
   Regra de ouro: o sidebar SÓ fecha em dois casos:
     1) o próprio botão hambúrguer é tocado outra vez
     2) o utilizador toca no overlay escuro fora do menu
   Nunca um listener global de "click no document" decide fechar o menu,
   porque isso corre ANTES do clique chegar ao botão de destino (exportar,
   importar, trocar de aba) e cancela a ação no Android. Cada botão interno
   é responsável por, no final da SUA PRÓPRIA ação, fechar o menu (se quiser).
*/
const hamburger = document.getElementById('hamburgerBtn');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebarOverlay');

function openSidebar() {
  sidebar.classList.add('open');
  overlay.classList.add('show');
  hamburger.classList.add('active');
}

function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
  hamburger.classList.remove('active');
}

hamburger.addEventListener('click', () => {
  if (sidebar.classList.contains('open')) closeSidebar();
  else openSidebar();
});

// Tocar no overlay (área escura fora do menu) fecha — é uma ação explícita
// do utilizador sobre um elemento que não tem outra função.
overlay.addEventListener('click', closeSidebar);

/* ============================================
   NAVEGAÇÃO ENTRE PAINÉIS (abas da sidebar)
   ============================================ */
function switchPanel(panelId) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panel-' + panelId)?.classList.add('active');

  document.querySelectorAll('.nav-item[data-panel]').forEach(item => {
    item.classList.toggle('active', item.dataset.panel === panelId);
  });

  const titles = {
    dashboard: ['Visão Geral', 'Resumo de toda a actividade do restaurante'],
    espetaculos: ['Nossos Espetáculos', 'Gerir noites de espetáculo e eventos ao vivo'],
    promocoes: ['Nossas Promoções', 'Ofertas e descontos activos no site'],
    destaques: ['Pratos em Destaque', 'Produtos que aparecem na vitrine principal'],
    convidados: ['Convidados Especiais', 'Artistas, chefs e personalidades em destaque'],
    galeria: ['Galeria de Fotos', 'Imagens gerais usadas pelo site'],
  };
  const t = titles[panelId] || ['', ''];
  document.getElementById('headerTitle').textContent = t[0];
  document.getElementById('headerSub').textContent = t[1];

  // A navegação É uma ação explícita de ir para outro lugar — aqui sim
  // faz sentido fechar o menu mobile, pois o destino já foi alcançado.
  closeSidebar();
}

document.querySelectorAll('.nav-item[data-panel]').forEach(item => {
  item.addEventListener('click', () => switchPanel(item.dataset.panel));
});

/* ============================================
   BOTÕES DO RODAPÉ DA SIDEBAR (Exportar / Importar / Ver site)
   ============================================
   Estes disparam a ação PRIMEIRO. O fechamento do menu (quando aplicável)
   acontece depois, em setTimeout(0), para nunca correr na frente da ação
   nativa do navegador (download, abrir seletor de ficheiro, navegação).
*/
document.getElementById('exportBtn')?.addEventListener('click', () => {
  exportJSON();
  setTimeout(closeSidebar, 0);
});

document.getElementById('importBtn')?.addEventListener('click', () => {
  document.getElementById('importFileInput').click();
  // não fechamos aqui — fechar agora cancelaria o file picker no Android.
  // O fechamento ocorre só depois que o ficheiro for de fato escolhido,
  // no handler de 'change' abaixo.
});

document.getElementById('importFileInput')?.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return; // utilizador cancelou — não fecha nada
  await importJSON(file);
  closeSidebar();
});

// "Ver site" é um link normal (<a href target="_blank">) — não precisa de JS.

function exportJSON() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `beijo-da-muata-backup-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('success', 'Backup exportado com sucesso.');
}

async function importJSON(file) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    let count = 0;
    for (const secao of SECTIONS) {
      const items = parsed[secao];
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        await createItem(secao, item);
        count++;
      }
    }
    toast('success', `${count} itens importados.`);
    await loadAllData();
  } catch (err) {
    console.error(err);
    toast('error', 'Ficheiro inválido ou erro ao importar.');
  }
}

/* ============================================
   TOAST
   ============================================ */
let toastTimer = null;
function toast(type, message) {
  const el = document.getElementById('toast');
  el.className = `toast show ${type}`;
  el.querySelector('.toast-msg').textContent = message;
  el.querySelector('.toast-icon').textContent = type === 'success' ? '✓' : '✕';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

/* ============================================
   CARREGAMENTO DE DADOS
   ============================================ */
async function loadAllData() {
  if (!isConfigured()) {
    showConfigWarning();
    return;
  }
  const data = await fetchAllData();
  if (!data) {
    toast('error', 'Não foi possível ligar ao Google Sheets.');
    return;
  }
  DB = {
    espetaculos: data.espetaculos || [],
    promocoes: data.promocoes || [],
    destaques: data.destaques || [],
    convidados: data.convidados || [],
    galeria: data.galeria || [],
  };
  renderDashboard();
  renderEspetaculos();
  renderPromocoes();
  renderDestaques();
  renderConvidados();
  renderGaleria();
}

function showConfigWarning() {
  document.querySelectorAll('.config-warning').forEach(el => el.style.display = 'block');
  setSyncStatus('off', 'Não configurado');
}

/* ============================================
   DASHBOARD
   ============================================ */
function renderDashboard() {
  document.getElementById('statEspetaculos').textContent = DB.espetaculos.length;
  document.getElementById('statPromocoes').textContent = DB.promocoes.length;
  document.getElementById('statDestaques').textContent = DB.destaques.length;
  document.getElementById('statConvidados').textContent = DB.convidados.length;

  document.querySelectorAll('.nav-item[data-panel="espetaculos"] .count').forEach(c => c.textContent = DB.espetaculos.length);
  document.querySelectorAll('.nav-item[data-panel="promocoes"] .count').forEach(c => c.textContent = DB.promocoes.length);
  document.querySelectorAll('.nav-item[data-panel="destaques"] .count').forEach(c => c.textContent = DB.destaques.length);
  document.querySelectorAll('.nav-item[data-panel="convidados"] .count').forEach(c => c.textContent = DB.convidados.length);
  document.querySelectorAll('.nav-item[data-panel="galeria"] .count').forEach(c => c.textContent = DB.galeria.length);
}

/* ============================================
   HELPERS GERAIS
   ============================================ */
function escapeHTML(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function setupPreview(inputId, previewId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) { preview.style.display = 'none'; return; }
    const reader = new FileReader();
    reader.onload = e => { preview.src = e.target.result; preview.style.display = 'block'; };
    reader.readAsDataURL(file);
  });
}

async function setBtnLoading(btn, loading) {
  btn.disabled = loading;
  btn.classList.toggle('loading', loading);
}

/* ============================================
   ESPETÁCULOS
   ============================================ */
setupPreview('espFile', 'espPreview');

document.getElementById('espForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('espSubmitBtn');
  const file = document.getElementById('espFile').files[0];
  if (!file) return toast('error', 'Escolha uma fotografia.');

  await setBtnLoading(btn, true);
  try {
    const imagem = await uploadImageToCloudinary(file);
    await createItem('espetaculos', {
      title: document.getElementById('espTitle').value.trim(),
      date: document.getElementById('espDate').value.trim(),
      desc: document.getElementById('espDesc').value.trim(),
      imagem,
    });
    toast('success', 'Espetáculo publicado.');
    e.target.reset();
    document.getElementById('espPreview').style.display = 'none';
    await loadAllData();
  } catch (err) {
    toast('error', err.message);
  } finally {
    await setBtnLoading(btn, false);
  }
});

function renderEspetaculos() {
  const list = document.getElementById('espList');
  if (!DB.espetaculos.length) {
    list.innerHTML = emptyState('🎭', 'Nenhum espetáculo publicado ainda.');
    return;
  }
  list.innerHTML = DB.espetaculos.map(item => itemRow(item, 'espetaculos', item.title, item.date)).join('');
}

/* ============================================
   PROMOÇÕES
   ============================================ */
setupPreview('promoFile', 'promoPreview');

document.getElementById('promoForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('promoSubmitBtn');
  const file = document.getElementById('promoFile').files[0];
  if (!file) return toast('error', 'Escolha uma fotografia.');

  await setBtnLoading(btn, true);
  try {
    const imagem = await uploadImageToCloudinary(file);
    await createItem('promocoes', {
      title: document.getElementById('promoTitle').value.trim(),
      discount: document.getElementById('promoDiscount').value.trim(),
      valid: document.getElementById('promoValid').value.trim(),
      desc: document.getElementById('promoDesc').value.trim(),
      imagem,
    });
    toast('success', 'Promoção publicada.');
    e.target.reset();
    document.getElementById('promoPreview').style.display = 'none';
    await loadAllData();
  } catch (err) {
    toast('error', err.message);
  } finally {
    await setBtnLoading(btn, false);
  }
});

function renderPromocoes() {
  const list = document.getElementById('promoList');
  if (!DB.promocoes.length) {
    list.innerHTML = emptyState('🏷️', 'Nenhuma promoção activa.');
    return;
  }
  list.innerHTML = DB.promocoes.map(item =>
    itemRow(item, 'promocoes', item.title, [item.discount, item.valid].filter(Boolean).join(' · '))
  ).join('');
}

/* ============================================
   PRATOS EM DESTAQUE
   ============================================ */
setupPreview('destFile', 'destPreview');

document.getElementById('destForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('destSubmitBtn');
  const file = document.getElementById('destFile').files[0];
  if (!file) return toast('error', 'Escolha uma fotografia.');

  await setBtnLoading(btn, true);
  try {
    const imagem = await uploadImageToCloudinary(file);
    await createItem('destaques', {
      name: document.getElementById('destName').value.trim(),
      cat: document.getElementById('destCat').value.trim(),
      price: document.getElementById('destPrice').value.trim(),
      desc: document.getElementById('destDesc').value.trim(),
      imagem,
    });
    toast('success', 'Produto publicado.');
    e.target.reset();
    document.getElementById('destPreview').style.display = 'none';
    await loadAllData();
  } catch (err) {
    toast('error', err.message);
  } finally {
    await setBtnLoading(btn, false);
  }
});

function renderDestaques() {
  const list = document.getElementById('destList');
  if (!DB.destaques.length) {
    list.innerHTML = emptyState('🍽️', 'Nenhum produto em destaque ainda.');
    return;
  }
  list.innerHTML = DB.destaques.map(item =>
    itemRow(item, 'destaques', item.name, [item.cat, item.price].filter(Boolean).join(' · '))
  ).join('');
}

/* ============================================
   CONVIDADOS ESPECIAIS
   ============================================ */
setupPreview('guestFile', 'guestPreview');

document.getElementById('guestForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('guestSubmitBtn');
  const file = document.getElementById('guestFile').files[0];
  if (!file) return toast('error', 'Escolha uma fotografia.');

  await setBtnLoading(btn, true);
  try {
    const imagem = await uploadImageToCloudinary(file);
    await createItem('convidados', {
      name: document.getElementById('guestName').value.trim(),
      role: document.getElementById('guestRole').value.trim(),
      date: document.getElementById('guestDate').value.trim(),
      bio: document.getElementById('guestBio').value.trim(),
      imagem,
    });
    toast('success', 'Convidado publicado.');
    e.target.reset();
    document.getElementById('guestPreview').style.display = 'none';
    await loadAllData();
  } catch (err) {
    toast('error', err.message);
  } finally {
    await setBtnLoading(btn, false);
  }
});

function renderConvidados() {
  const list = document.getElementById('guestList');
  if (!DB.convidados.length) {
    list.innerHTML = emptyState('🌟', 'Nenhum convidado especial cadastrado.');
    return;
  }
  list.innerHTML = DB.convidados.map(item =>
    itemRow(item, 'convidados', item.name, [item.role, item.date].filter(Boolean).join(' · '))
  ).join('');
}

/* ============================================
   GALERIA (grid simples)
   ============================================ */
setupPreview('galFile', 'galPreview');

document.getElementById('galForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('galSubmitBtn');
  const file = document.getElementById('galFile').files[0];
  if (!file) return toast('error', 'Escolha uma fotografia.');

  await setBtnLoading(btn, true);
  try {
    const imagem = await uploadImageToCloudinary(file);
    await createItem('galeria', {
      caption: document.getElementById('galCaption').value.trim(),
      imagem,
    });
    toast('success', 'Foto adicionada à galeria.');
    e.target.reset();
    document.getElementById('galPreview').style.display = 'none';
    await loadAllData();
  } catch (err) {
    toast('error', err.message);
  } finally {
    await setBtnLoading(btn, false);
  }
});

function renderGaleria() {
  const grid = document.getElementById('galGrid');
  if (!DB.galeria.length) {
    grid.innerHTML = emptyState('🖼️', 'Nenhuma foto na galeria ainda.');
    return;
  }
  grid.innerHTML = `<div class="gallery-tiles">` + DB.galeria.map(item => `
    <div class="gallery-tile">
      <img src="${escapeHTML(item.imagem)}" alt="${escapeHTML(item.caption || '')}" loading="lazy" />
      <button class="gallery-del" title="Remover" onclick="removeItem('galeria','${item.id}')">✕</button>
      ${item.caption ? `<span class="gallery-caption">${escapeHTML(item.caption)}</span>` : ''}
    </div>
  `).join('') + `</div>`;
}

/* ============================================
   LISTA GENÉRICA (item-row) + remoção
   ============================================ */
function itemRow(item, secao, name, meta) {
  return `
    <div class="item-row">
      <div class="item-thumb"><img src="${escapeHTML(item.imagem)}" alt="${escapeHTML(name || '')}" loading="lazy" /></div>
      <div class="item-info">
        <div class="item-name">${escapeHTML(name || '(sem título)')}</div>
        <div class="item-meta">${escapeHTML(meta || '')}</div>
      </div>
      <div class="item-actions">
        <button class="btn btn-danger btn-sm" onclick="removeItem('${secao}','${item.id}')">Remover</button>
      </div>
    </div>`;
}

function emptyState(icon, text) {
  return `<div class="empty"><div class="e-icon">${icon}</div><div class="e-text">${text}</div></div>`;
}

async function removeItem(secao, id) {
  if (!confirm('Remover esta publicação? Esta acção não pode ser desfeita.')) return;
  try {
    await deleteItemRemote(secao, id);
    toast('success', 'Removido com sucesso.');
    await loadAllData();
  } catch (err) {
    toast('error', err.message);
  }
}

/* ============================================
   BOOT
   ============================================ */
function boot() {
  switchPanel('dashboard');
  loadAllData();
}

if (sessionStorage.getItem('bdm_admin_unlocked') === '1') {
  showApp();
}