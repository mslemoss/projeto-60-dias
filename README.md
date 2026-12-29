# Sistema de Treino — Projeto 60 Dias

[![Deploy (GitHub Pages)](https://github.com/mslemoss/projeto-60-dias/actions/workflows/deploy.yml/badge.svg)](https://github.com/mslemoss/projeto-60-dias/actions/workflows/deploy.yml)

**App em produção:** https://mslemoss.github.io/projeto-60-dias/

PWA de acompanhamento de treino com progressão automática por execução, cronômetro em segundo plano, HIIT/Tabata, relatório de evolução e sincronização multiusuário com Planilha Google.

Stack: HTML + JavaScript (módulos ES) + [Vite](https://vite.dev) + [Tailwind CSS 3](https://tailwindcss.com). Fontes (Inter, Manrope) e ícones (Phosphor, só os usados) são empacotados localmente, então o app funciona offline depois da primeira visita.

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
npm test          # lint (erros reais) + testes (Vitest) + simulador do Apps Script
npm run test:watch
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
  expose-globals.js     Funções que o HTML pode chamar (data-onclick="..."); nada vai para o window
  vendor.js             Fontes e ícones empacotados
  styles/main.css       Estilos do app + camadas do Tailwind
  data/                 Dados puros: exercícios, fichas, vídeos, guias, regras
  core/                 Estado, storage, agenda, perfil, tema, áudio, UI, sessão admin, merge de estados,
                        PIN (pin-hash), eventos do HTML (dom-actions), acessibilidade (a11y), contraste (color)
  features/             Telas e funcionalidades
    workout/              Treino do dia (cabeçalho, séries, timers, troca, finalizar)
    report/               Relatório, peso corporal, backup, gráfico de carga
    demo/                 Modal de demonstração (SVG 2D + vídeo)
    wizard.js  hiit.js  catalog.js  modules-tab.js  cloud-sync.js  pwa.js  admin-audit.js
vite.config.js          Plugins: includes de HTML (partials), fontes de ícones reduzidas e pré-cache do service worker
postcss.config.js       Tailwind + poda dos ícones Phosphor não usados
tests/                  Vitest (lógica pura) e tests/gas (simulador do Apps Script)
tailwind.config.js      Tema (cores e fontes)
```

## Convenções

- **Módulos ES.** Cada arquivo importa o que usa; não há mais variáveis globais compartilhadas. Estado que outros módulos precisam *reatribuir* (ex.: `appState`) é alterado por setters exportados (`setAppState`).
- **Eventos no HTML.** Não use `onclick="..."`: use `data-onclick="minhaFuncao('texto', 3)"` (também `data-onchange`, `data-oninput`, `data-onerror`). Um ouvinte único (`src/core/dom-actions.js`) lê o atributo e chama a função registrada em `src/expose-globals.js`; só aceita nome de função e argumentos literais (textos, números, `this.value`, `this.checked`, `event`), nunca JavaScript arbitrário. Ao criar um botão novo, exporte a função e registre-a lá (um teste falha se sobrar `onclick=` no código).
- **Ícones.** Cite o ícone no código como classe completa (`ph-fill ph-heart`): o build leva só os ícones citados (CSS e fonte). Não monte o nome por concatenação.
- **Cores de texto.** Use `text-accentFg` / `text-accent2Fg` para texto colorido (já ajustados ao contraste do tema) e `text-slate-400` ou mais claro para texto secundário. `text-accent` serve só para fundos/bordas (`bg-accent`, `border-accent`).
- **Sincronização.** Abrir o app confere a nuvem antes de enviar; treinos, pesagens e cargas dos dois lados são unidos (`merge-state.js`). Para apagar um treino/pesagem de propósito, registre o id em `deletedWorkoutIds` / `deletedWeightIds`, senão a união o traz de volta. Edição do usuário usa `saveState()`; render e dados recém-baixados usam `persistLocal()` (não mexem no carimbo nem enviam).
- **Tempo de treino.** Só conta depois que o usuário toca em "Iniciar treino" (`session-clock.js`); nada inicia sozinho. A duração é salva em segundos (`durationSeconds`) e exibida como `HH:MM:SS` (`formatDuration`/`formatSessionDuration` em `utils.js`, que também leem os formatos antigos do histórico). Treino finalizado sem cronômetro recebe duração estimada e `durationEstimated: true`.
- **Acessibilidade.** Botão só com ícone precisa de `aria-label`; modais têm `role="dialog"` (Esc fecha, foco preso, `data-no-escape` desliga o Esc).
- **HTML em partials.** Use `<!--@include partials/arquivo.html-->` no `index.html` (aceita aninhar).
- **Tailwind.** As classes são geradas no build a partir de `index.html`, `partials/` e `src/`. Não monte nomes de classe por concatenação (`"bg-" + cor`): escreva a classe completa para o Tailwind encontrá-la.
- **Service worker.** A lista de arquivos e o nome do cache são gerados no build; não precisa versionar manualmente.
- **Admin.** Quem é administrador é decidido pelo Apps Script (`isAdmin` na resposta de login); nenhum e-mail de admin fica no código.
- **Design.** As cores são tokens (`accent`, `accent2`, `success`, `warning`, `bgMain`, `bgCard`, `bgInput`, `borderSubtle`) definidos como variáveis CSS em `src/styles/main.css` e mapeados em `tailwind.config.js`. Use sempre os tokens (ex.: `bg-accent/15`), não cores fixas: o tema do usuário (`src/core/theme.js`) troca as variáveis em tempo de execução. Verde (`success`) é só para "concluído".
