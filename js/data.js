/* ============================================
   BEIJO DA MUATA — Conexão com o "banco de dados"
   (Google Apps Script publicado como Web App, que lê
   uma Google Sheet e devolve JSON)
   ============================================ */

// !! IMPORTANTE !!
// Troque a URL abaixo pela URL do seu Google Apps Script implantado.
// Veja o arquivo INSTRUCOES.md para o passo a passo completo.
const API_URL = 'COLE_AQUI_A_URL_DO_SEU_APPS_SCRIPT';

const SECTIONS = ['espetaculos', 'promocoes', 'produtos', 'convidados'];

/**
 * Busca todos os posts cadastrados pelo restaurante.
 * Espera um JSON no formato:
 * { "espetaculos": [...], "promocoes": [...], "produtos": [...], "convidados": [...] }
 * Cada item: { titulo, descricao, imagem, preco?, data?, selo? }
 */
async function fetchPosts() {
  if (!API_URL || API_URL.includes('COLE_AQUI')) {
    console.warn('[Beijo da Muata] API_URL ainda não configurada — usando conteúdo de exemplo.');
    return null;
  }
  try {
    const res = await fetch(API_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('Resposta não OK: ' + res.status);
    return await res.json();
  } catch (err) {
    console.error('[Beijo da Muata] Falha ao buscar dados:', err);
    return null;
  }
}

function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderEspetaculos(items) {
  const track = document.getElementById('espetaculosTrack');
  if (!track) return;
  if (!items || !items.length) {
    track.innerHTML = `<div class="gallery-empty">Em breve, novas noites de espetáculo por aqui ✨</div>`;
    return;
  }
  track.innerHTML = items.map(item => `
    <article class="gallery-card reveal is-visible">
      <img src="${escapeHTML(item.imagem)}" alt="${escapeHTML(item.titulo || 'Espetáculo no Beijo da Muata')}" loading="lazy" />
      ${item.titulo ? `<span class="card-tag">${escapeHTML(item.titulo)}</span>` : ''}
    </article>
  `).join('');
}

function renderPromocoes(items) {
  const grid = document.getElementById('promocoesGrid');
  if (!grid) return;
  if (!items || !items.length) {
    grid.innerHTML = `<p class="lede">Nenhuma promoção ativa no momento — volte em breve!</p>`;
    return;
  }
  grid.innerHTML = items.map(item => `
    <article class="promo-card reveal is-visible">
      <div class="promo-img">
        <img src="${escapeHTML(item.imagem)}" alt="${escapeHTML(item.titulo || 'Promoção')}" loading="lazy" />
      </div>
      ${item.selo ? `<span class="promo-seal">${escapeHTML(item.selo)}</span>` : ''}
      <div class="promo-body">
        <h3>${escapeHTML(item.titulo || '')}</h3>
        <p>${escapeHTML(item.descricao || '')}</p>
      </div>
    </article>
  `).join('');
}

function renderProdutos(items) {
  const grid = document.getElementById('produtosGrid');
  if (!grid) return;
  if (!items || !items.length) {
    grid.innerHTML = `<p class="lede">Os destaques do chef estão sendo preparados — volte em breve!</p>`;
    return;
  }
  grid.innerHTML = items.map(item => `
    <article class="product-card reveal is-visible">
      <div class="product-frame">
        <div class="inner">
          <img src="${escapeHTML(item.imagem)}" alt="${escapeHTML(item.titulo || 'Produto em destaque')}" loading="lazy" />
        </div>
      </div>
      <h3>${escapeHTML(item.titulo || '')}</h3>
      ${item.preco ? `<span class="price">${escapeHTML(item.preco)}</span>` : ''}
    </article>
  `).join('');
}

function renderConvidados(items) {
  const grid = document.getElementById('convidadosGrid');
  if (!grid) return;
  if (!items || !items.length) {
    grid.innerHTML = `<p class="lede" style="color:var(--sand-100)">Nossos próximos convidados especiais serão revelados em breve.</p>`;
    return;
  }
  grid.innerHTML = items.map(item => `
    <article class="guest-card reveal is-visible">
      <div class="guest-img">
        <img src="${escapeHTML(item.imagem)}" alt="${escapeHTML(item.titulo || 'Convidado especial')}" loading="lazy" />
      </div>
      <div class="guest-info">
        ${item.data ? `<span class="guest-date">${escapeHTML(item.data)}</span>` : ''}
        <h3>${escapeHTML(item.titulo || '')}</h3>
        <p>${escapeHTML(item.descricao || '')}</p>
      </div>
    </article>
  `).join('');
}

async function loadAllSections() {
  const data = await fetchPosts();
  // Se não houver dados reais ainda, os blocos HTML estáticos de exemplo
  // (já presentes no index.html) permanecem visíveis.
  if (!data) return;

  renderEspetaculos(data.espetaculos);
  renderPromocoes(data.promocoes);
  renderProdutos(data.produtos);
  renderConvidados(data.convidados);

  if (typeof installImageFallbacks === 'function') installImageFallbacks();
}

document.addEventListener('DOMContentLoaded', loadAllSections);
