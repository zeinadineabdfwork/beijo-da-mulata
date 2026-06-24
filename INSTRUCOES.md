# Beijo da Muata — Guia de Configuração

Este site tem **duas páginas**:

- `index.html` → site público (para clientes verem)
- `admin.html` → painel interno (para o restaurante publicar fotos)

Ambas já estão prontas e bonitas. Falta só **3 passos de configuração gratuita**
para tudo funcionar de verdade, sem gastar dinheiro, e funcionando no GitHub Pages.

---

## Visão geral da arquitetura

```
[admin.html]  →  Cloudinary (guarda a imagem)  →  Google Sheets (guarda os dados)
                                                          ↓
[index.html]  ←──────────────  lê os dados  ←────────────┘
```

- **GitHub Pages**: hospeda os arquivos HTML/CSS/JS (grátis)
- **Cloudinary**: guarda as imagens enviadas (grátis até 25GB/mês)
- **Google Sheets + Apps Script**: funciona como banco de dados (100% grátis, sem limite de tempo)

Nenhum desses serviços pede cartão de crédito no plano gratuito.

---

## Passo 1 — Criar a planilha (banco de dados)

1. Acesse [sheets.google.com](https://sheets.google.com) e crie uma planilha nova.
   Pode chamar de "Beijo da Muata - Dados".
2. No menu, vá em **Extensões → Apps Script**.
3. Vai abrir um editor com um arquivo `Code.gs` vazio. **Apague tudo** e cole
   o conteúdo do arquivo `google-apps-script.gs` (está junto com este projeto).
4. Clique no ícone de disquete (salvar).
5. Clique em **Implantar → Nova implantação**.
   - Clique na engrenagem ⚙️ ao lado de "Selecionar tipo" e escolha **Aplicação Web**.
   - Em "Executar como": deixe **Eu (seu e-mail)**.
   - Em "Quem tem acesso": escolha **Qualquer pessoa**.
   - Clique em **Implantar**.
6. Google vai pedir para autorizar o script — clique em **Autorizar acesso**,
   escolha sua conta, clique em "Avançado" → "Acessar [nome do projeto] (não seguro)"
   → "Permitir". (Isso é normal: é o seu próprio script, criado por você.)
7. Copie a **URL do aplicativo da Web** que aparece (algo como
   `https://script.google.com/macros/s/AKfycb.../exec`).

Guarde essa URL — você vai usá-la no Passo 3.

---

## Passo 2 — Criar a conta Cloudinary (guarda as fotos)

1. Acesse [cloudinary.com](https://cloudinary.com) e crie uma conta gratuita.
2. No painel (Dashboard), copie o seu **Cloud name** (aparece no topo).
3. Vá em **Settings (engrenagem) → Upload**.
4. Role até **Upload presets** → clique em **Add upload preset**.
5. Mude **Signing Mode** de "Signed" para **Unsigned**.
6. Dê um nome simples ao preset (ex: `beijo_da_muata`) e salve.
7. Anote: o **Cloud name** e o **nome do preset**.

---

## Passo 3 — Conectar tudo nos arquivos

Abra o arquivo `js/data.js` e troque a linha:

```js
const API_URL = 'COLE_AQUI_A_URL_DO_SEU_APPS_SCRIPT';
```

pela URL que você copiou no Passo 1.

Depois abra o arquivo `admin.html`, procure a secção `<script>` no final, e
troque estas três linhas:

```js
const TEAM_PASSWORD = 'muata2026';                 // escolha a senha da equipa
const CLOUDINARY_CLOUD_NAME = 'COLE_SEU_CLOUD_NAME'; // do Passo 2
const CLOUDINARY_UPLOAD_PRESET = 'COLE_SEU_UPLOAD_PRESET'; // do Passo 2
const API_URL = 'COLE_AQUI_A_URL_DO_SEU_APPS_SCRIPT'; // mesma URL do Passo 1
```

Salve os dois arquivos.

---

## Passo 4 — Publicar no GitHub Pages

1. Crie um repositório novo no GitHub (pode ser público).
2. Envie todos os arquivos desta pasta para o repositório (`index.html`,
   `admin.html`, pasta `css/`, pasta `js/`).
3. No repositório, vá em **Settings → Pages**.
4. Em "Source", escolha a branch `main` e a pasta `/ (root)`.
5. Salve. Em alguns minutos seu site estará em:
   `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`

A página de admin ficará em:
`https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/admin.html`

> Dica: como o `admin.html` tem `noindex` no cabeçalho, ele não aparece no
> Google, mas qualquer pessoa com o link e a senha pode entrar — é uma
> proteção simples, ideal para uso interno da equipa. Para algo mais forte
> no futuro, dá para evoluir para login real.

---

## Como o restaurante vai usar no dia a dia

1. Abrir `admin.html` no telemóvel ou computador.
2. Digitar a senha da equipa.
3. Escolher a secção (Espetáculos, Promoções, Produtos ou Convidados).
4. Enviar a foto, escrever o título e (se quiser) a descrição.
5. Clicar em "Publicar no site".
6. Em segundos, a foto aparece automaticamente em `index.html` para todos os
   visitantes — sem precisar tocar em código nunca mais.

---

## Personalizações fáceis que você pode fazer sozinho

- **Trocar textos**: abra `index.html` e edite o texto diretamente.
- **Trocar logo/cores**: as cores estão centralizadas no topo de `css/style.css`
  (procure por `:root`).
- **Endereço, telefone, redes sociais**: estão no rodapé de `index.html`,
  dentro de `<footer id="contato">`.
- **Trocar a senha do admin**: edite `TEAM_PASSWORD` em `admin.html`.

---

## Dúvidas comuns

**"O site carrega mas as fotos não aparecem."**
→ Verifique se a `API_URL` foi colada corretamente nos dois arquivos
(`js/data.js` e `admin.html`) e se termina em `/exec`.

**"Erro de CORS ao publicar uma foto."**
→ Confirme que escolheu "Quem tem acesso: Qualquer pessoa" no Passo 1.6.

**"Quero trocar a senha do admin."**
→ Edite a linha `const TEAM_PASSWORD = '...'` em `admin.html`.
