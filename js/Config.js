/* ============================================
   BEIJO DA MUATA — Configuração do Painel Admin
   ============================================ */

// !! IMPORTANTE !! Preencha estes 4 valores antes de usar em produção.
// Veja o INSTRUCOES.md do projeto principal do site para o passo a passo.
const CONFIG = {
  TEAM_PASSWORD: 'muata2026',

  // Google Apps Script (Web App) — mesma URL usada no site público
  API_URL: 'COLE_AQUI_A_URL_DO_SEU_APPS_SCRIPT',

  // Cloudinary (gratuito, upload "unsigned")
  CLOUDINARY_CLOUD_NAME: 'COLE_SEU_CLOUD_NAME',
  CLOUDINARY_UPLOAD_PRESET: 'COLE_SEU_UPLOAD_PRESET',
};

function isConfigured() {
  return !CONFIG.API_URL.includes('COLE_AQUI')
      && !CONFIG.CLOUDINARY_CLOUD_NAME.includes('COLE_SEU')
      && !CONFIG.CLOUDINARY_UPLOAD_PRESET.includes('COLE_SEU');
}