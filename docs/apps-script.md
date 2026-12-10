# Apps Script (Planilha Google)

O front-end conversa com um Web App do Google Apps Script (`VITE_GAS_URL`). Tudo que o
navegador chama é visível para quem usa o app, então **quem protege os dados é o
Apps Script**, não o front-end. O código do script fica em
[`apps-script/Code.gs`](../apps-script/Code.gs): cole-o no editor do Apps Script da planilha.

## Contrato

Requisição `POST` com `Content-Type: text/plain;charset=utf-8` e corpo JSON:

| campo      | descrição                                                                 |
|------------|---------------------------------------------------------------------------|
| `action`   | `"login"` (abre/cria o perfil e devolve o estado) ou `"save"` (grava)     |
| `email`    | e-mail do atleta (minúsculo)                                              |
| `userName` | nome/apelido                                                              |
| `pinHash`  | chave antiga derivada de e-mail + PIN (`buildLegacyVaultKey` em `src/core/pin-hash.js`) |
| `pinHashV2`| chave forte (PBKDF2, 150 mil voltas) do mesmo PIN: `"v2_"` + 64 hex (opcional)  |
| `state`    | estado completo do app (JSON)                                             |
| `baseTimestamp` | só no `save`: `updatedAtTimestamp` da última versão da nuvem que o aparelho viu |

Resposta JSON: `{ ok, error?, code?, conflict?, isNewUser?, isAdmin?, userName?, state? }`.

- `code: "NEED_V2"`: a conta já foi migrada para o PIN forte e este aparelho só tem a chave antiga; o app pede para entrar de novo.
- `conflict: true` (em `save`): outro aparelho salvou depois. Nada é gravado; `state` traz o estado da planilha e o app une os dois (`src/core/merge-state.js`) antes de reenviar.

## Atualizar o script (uma vez)

1. Abra a planilha → **Extensões → Apps Script**, apague o conteúdo e cole
   [`apps-script/Code.gs`](../apps-script/Code.gs). Salve.
2. **Configurações do projeto → Propriedades do script → Adicionar propriedade**:
   `ADMIN_EMAIL` = e-mail do administrador. Sem ela ninguém é admin (o app funciona
   normalmente, só o painel de auditoria fica oculto).
3. **Implantar → Nova implantação → App da Web** (executar como "Eu"; acesso "Qualquer
   pessoa") e copie a URL `/exec`.
4. Coloque a URL na variável `VITE_GAS_URL` (GitHub: *Settings → Secrets and variables →
   Actions → Variables*; local: `.env`) e, em **Gerenciar implantações**, arquive a
   antiga. A URL antiga continua no histórico público do Git; arquivá-la a invalida.

Dá para só editar a implantação existente (**Editar → Nova versão**) e manter a mesma
URL, mas aí a URL exposta no Git segue válida.

## O que o `Code.gs` faz além do original

| Mudança | Por quê |
|---------|---------|
| `isAdmin` no login (compara com `ADMIN_EMAIL`) | admin decidido pelo servidor, não pelo front-end |
| 5 PINs errados por e-mail bloqueiam por 15 min (`CacheService`) | reduz força bruta; vale para `login` e `save` |
| Estado dividido em várias células (coluna L em diante, 45 mil caracteres cada) | o Sheets limita a célula a 50 mil caracteres; antes, um estado grande fazia o salvamento falhar |
| Linhas antigas (JSON inteiro na coluna L) continuam sendo lidas e são migradas no próximo `save` | sem migração manual |
| Textos que começam com `=`, `+`, `-`, `@` perdem esse prefixo | impede injeção de fórmulas na planilha |
| Lê só a coluna de e-mails/IDs e grava o histórico em lote | mais rápido conforme a planilha cresce |
| Valida e-mail, tamanho do corpo (700 mil caracteres) e `tryLock` com resposta de "servidor ocupado" | falha de forma explícita em vez de exceção |
| **PIN forte (v2)**: a coluna `PinHash` passa a guardar `v2$...` = SHA-256 de (`PIN_PEPPER` + e-mail + `pinHashV2`) | quem só enxerga a planilha não consegue usar nem quebrar o hash; o `PIN_PEPPER` é gerado sozinho nas Propriedades do script |
| Migração automática no primeiro login após a atualização | contas antigas entram com a chave antiga uma última vez, são regravadas em v2; nada a fazer na planilha |
| `baseTimestamp` no `save` devolve `conflict` se a planilha tem versão mais nova | dois aparelhos não se sobrescrevem; o app une treinos, pesagens e cargas dos dois |

O comportamento é conferido por um simulador local do Google Sheets
(`npm test` roda [`tests/gas/gas-test.cjs`](../tests/gas/gas-test.cjs): admin, bloqueio, estados grandes,
formato antigo, fórmulas, PIN v2, migração e conflitos). Não substitui um teste real: depois de
implantar, faça um login e um `save` pelo app e olhe a planilha.

### Ao atualizar para a versão com PIN forte

- A ordem de implantação não importa: o app novo funciona com o script antigo (só não migra) e o
  script novo funciona com o app antigo (só não migra).
- Após migrar, um aparelho que ainda só tem a chave antiga (nunca digitou o PIN depois da
  atualização) recebe "Entre novamente para sincronizar": basta sair e entrar com e-mail e PIN.
  Os dados do aparelho não se perdem; eles são unidos aos da planilha no login.
- **Não apague a propriedade `PIN_PEPPER`.** Sem ela os hashes v2 gravados deixam de bater e todas as
  contas migradas precisariam de redefinição manual. Faça uma cópia do valor em local seguro.

## Pontos de atenção

- O bloqueio por e-mail também permite que alguém bloqueie a conta de outra pessoa
  (15 min) errando o PIN de propósito. É o custo de não ter IP no Apps Script.
- Um PIN de 4 dígitos tem só 10 mil combinações. O limite de 5 tentativas por 15 minutos torna a
  força bruta online lenta (~20 dias para esgotar), e o PBKDF2 + segredo do servidor impedem
  quebrar o hash offline. Mesmo assim, incentive PINs maiores (o app exige 4+).
- Contas ainda não migradas (que não entraram desde a atualização) continuam com o hash antigo
  de 32 bits na planilha até o primeiro login.
- A planilha é a fonte da verdade: restrinja quem pode editar/ver as abas.
- Não registre `pinHash` em logs nem devolva o `state` de um e-mail sem validar o `pinHash`.
