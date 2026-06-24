/* ============================================
   BEIJO DA MUATA — Flores SVG (assinatura visual)
   ============================================ */

// Uma flor "adormecida" (apenas contorno) usada na textura de fundo
function outlineFlowerSVG(strokeColor = '#5A2C16', opacity = 0.55) {
  return `
  <g stroke="${strokeColor}" stroke-opacity="${opacity}" fill="none" stroke-width="1.2">
    <path d="M70 20 C 80 10, 95 15, 92 32 C 105 35, 108 50, 95 58 C 105 68, 98 82, 84 80 C 86 95, 72 102, 62 92 C 52 102, 38 95, 40 80 C 26 82, 19 68, 29 58 C 16 50, 19 35, 32 32 C 29 15, 44 10, 54 20 C 58 14, 66 14, 70 20 Z" />
    <circle cx="62" cy="56" r="9" />
    <path d="M62 47 L62 38 M70 50 L78 44 M73 60 L82 62 M68 67 L72 75 M56 67 L52 75 M51 60 L42 62 M54 50 L46 44" />
  </g>`;
}

// Flor "acordada" (colorida) — usada no hero e como destaque pontual na textura
function liveFlowerSVG(id = 'liveFlower') {
  return `
  <svg viewBox="0 0 200 200" class="hero-flower" role="img" aria-label="Flor rosa, símbolo do Beijo da Muata">
    <defs>
      <radialGradient id="${id}-petal" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stop-color="#FFE3F0" />
        <stop offset="55%" stop-color="#FFA9CE" />
        <stop offset="100%" stop-color="#FF75B4" />
      </radialGradient>
      <radialGradient id="${id}-center" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F4F49A" />
        <stop offset="100%" stop-color="#C7D66B" />
      </radialGradient>
    </defs>
    <g transform="translate(100,100)">
      ${[0, 72, 144, 216, 288].map(angle => `
        <g transform="rotate(${angle})">
          <path d="M0,-14 C 22,-50 46,-46 40,-14 C 58,-6 56,18 32,18 C 36,40 14,52 0,34 C -14,52 -36,40 -32,18 C -56,18 -58,-6 -40,-14 C -46,-46 -22,-50 0,-14 Z"
                fill="url(#${id}-petal)" stroke="#E85C9C" stroke-width="0.8" stroke-opacity="0.5" />
          <path d="M0,-10 L0,28 M-10,-2 L-22,10 M10,-2 L22,10" stroke="#C23E78" stroke-width="0.8" stroke-opacity="0.55" fill="none" />
        </g>
      `).join('')}
      <circle r="16" fill="url(#${id}-center)" />
      <g stroke="#9A6B1E" stroke-width="1" opacity="0.6">
        ${Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * 360;
          return `<line x1="0" y1="0" x2="0" y2="-13" transform="rotate(${a})" />`;
        }).join('')}
      </g>
    </g>
  </svg>`;
}

// Gera um data-URI SVG para usar como background-image (textura repetida)
function floralTextureDataURI() {
  const tile = `
  <svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280">
    <rect width="280" height="280" fill="none"/>
    <g transform="translate(0,0)">${outlineFlowerSVG()}</g>
    <g transform="translate(140,140)">${outlineFlowerSVG()}</g>
    <g transform="translate(210,0) scale(0.85)">${outlineFlowerSVG()}</g>
    <g transform="translate(0,210) scale(0.85)">${outlineFlowerSVG()}</g>
  </svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(tile)}")`;
}

function injectFloralTextures() {
  document.querySelectorAll('.floral-texture').forEach(el => {
    el.style.backgroundImage = floralTextureDataURI();
  });
}

function injectHeroFlower() {
  const mount = document.getElementById('heroFlowerMount');
  if (mount) mount.innerHTML = liveFlowerSVG('hf');
}

// Placeholder elegante usado quando uma imagem (de exemplo ou real) falha
// ao carregar — em vez de um "ícone quebrado" feio, mostra a flor da casa.
function placeholderDataURI() {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="#5A2C16"/>
    <g transform="translate(100,100) scale(0.7)" opacity="0.65">
      ${[0, 72, 144, 216, 288].map(angle => `
        <g transform="rotate(${angle})">
          <path d="M0,-14 C 22,-50 46,-46 40,-14 C 58,-6 56,18 32,18 C 36,40 14,52 0,34 C -14,52 -36,40 -32,18 C -56,18 -58,-6 -40,-14 C -46,-46 -22,-50 0,-14 Z"
                fill="#FFA9CE" />
        </g>
      `).join('')}
      <circle r="16" fill="#D9D98A" />
    </g>
  </svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

function installImageFallbacks() {
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = '1';
      img.src = placeholderDataURI();
      img.style.objectFit = 'cover';
      img.style.background = '#5A2C16';
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  injectFloralTextures();
  injectHeroFlower();
  installImageFallbacks();
});
