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
| `pinHash`  | chave derivada de e-mail + PIN (`buildCloudVaultKey` em `cloud-sync.js`)  |
| `state`    | estado completo do app (JSON)                                             |

Resposta JSON: `{ ok, error?, isNewUser?, isAdmin?, userName?, state? }`.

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

O comportamento foi conferido com um simulador local do Google Sheets (admin, bloqueio,
estados grandes, formato antigo, fórmulas). Não substitui um teste real: depois de
implantar, faça um login e um `save` pelo app e olhe a planilha.

## Pontos de atenção

- O bloqueio por e-mail também permite que alguém bloqueie a conta de outra pessoa
  (15 min) errando o PIN de propósito. É o custo de não ter IP no Apps Script.
- `buildCloudVaultKey` usa um hash de 32 bits (estilo djb2). Como o PIN tem só 4+ dígitos,
  continua fácil de adivinhar mesmo com o limite de tentativas. Trocar por PBKDF2/SHA-256
  exige migração (aceitar o formato antigo e o novo, regravando no novo após um login
  válido), senão os usuários atuais perdem acesso.
- A coluna `PinHash` da planilha guarda o hash em texto: restrinja quem edita/vê a planilha.
- Não registre `pinHash` em logs nem devolva o `state` de um e-mail sem validar o `pinHash`.
