# Sistema de Treino — Projeto 60 Dias

PWA de acompanhamento de treino com progressão automática por execução, cronômetro em segundo plano, HIIT/Tabata, relatório de evolução e sincronização multiusuário com Planilha Google.

Stack: HTML + JavaScript (módulos ES) + [Vite](https://vite.dev) + [Tailwind CSS 3](https://tailwindcss.com). Fontes (Inter, Chakra Petch) e ícones (Phosphor) são empacotados localmente, então o app funciona offline depois da primeira visita.

## Como rodar

Requer Node 18+.

```powershell
npm install
npm run dev
```

Outros comandos:

```powershell
npm run build     # gera dist/ (com service worker e lista de cache)
npm run preview   # serve dist/ para testar a versão de produção
```

### Configuração

Copie `.env.example` para `.env` e preencha `VITE_GAS_URL` (URL `/exec` do Apps Script). Sem ela a sincronização com a Planilha fica desativada e o app roda só com `localStorage`. O código do backend está em [apps-script/Code.gs](apps-script/Code.gs); instalação e detalhes em [docs/apps-script.md](docs/apps-script.md).

## Deploy

O workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) faz build e publica no GitHub Pages a cada push em `main`. Configuração única:

1. **Settings → Pages → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables**: crie `VITE_GAS_URL`.

## Estrutura

```
index.html              Esqueleto da página (inclui os partials)
partials/               Pedaços de HTML: header, tabs/, modals/, bottom-nav...
public/                 Copiado como está: manifest.json, sw.js, icons/
src/
  main.js               Entrada: vendors, estilos, módulos e ponte de globais
  config.js             Configuração de build (VITE_GAS_URL)
  expose-globals.js     Funções usadas por onclick="..." no HTML (window)
  vendor.js             Fontes e ícones empacotados
  styles/main.css       Estilos do app + camadas do Tailwind
  data/                 Dados puros: exercícios, fichas, vídeos, guias, regras
  core/                 Estado, storage, agenda, perfil, tema, áudio, UI, sessão admin
  features/             Telas e funcionalidades
    workout/              Treino do dia (cabeçalho, séries, timers, troca, finalizar)
    report/               Relatório, peso corporal, backup, gráfico de carga
    demo/                 Modal de demonstração (SVG 2D + vídeo)
    wizard.js  hiit.js  catalog.js  modules-tab.js  cloud-sync.js  pwa.js  admin-audit.js
vite.config.js          Plugins: includes de HTML (partials) e pré-cache do service worker
tailwind.config.js      Tema (cores e fontes)
```

## Convenções

- **Módulos ES.** Cada arquivo importa o que usa; não há mais variáveis globais compartilhadas. Estado que outros módulos precisam *reatribuir* (ex.: `appState`) é alterado por setters exportados (`setAppState`).
- **Handlers inline (`onclick="..."`).** O HTML ainda chama funções pelo nome, então elas precisam estar em `src/expose-globals.js`. Ao criar um botão novo com `onclick="minhaFuncao()"`, exporte a função e adicione-a lá.
- **HTML em partials.** Use `<!--@include partials/arquivo.html-->` no `index.html` (aceita aninhar).
- **Tailwind.** As classes são geradas no build a partir de `index.html`, `partials/` e `src/`. Não monte nomes de classe por concatenação (`"bg-" + cor`): escreva a classe completa para o Tailwind encontrá-la.
- **Service worker.** A lista de arquivos e o nome do cache são gerados no build; não precisa versionar manualmente.
- **Admin.** Quem é administrador é decidido pelo Apps Script (`isAdmin` na resposta de login); nenhum e-mail de admin fica no código.
- **Design.** As cores são tokens (`accent`, `accent2`, `success`, `warning`, `bgMain`, `bgCard`, `bgInput`, `borderSubtle`) definidos como variáveis CSS em `src/styles/main.css` e mapeados em `tailwind.config.js`. Use sempre os tokens (ex.: `bg-accent/15`), não cores fixas: o tema do usuário (`src/core/theme.js`) troca as variáveis em tempo de execução. Verde (`success`) é só para "concluído".
