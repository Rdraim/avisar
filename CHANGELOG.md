<p align="right">
  <a href="CHANGELOG.md"><img src="assets/support/flag-pt-br.svg" width="36" height="24" alt="Português brasileiro" title="Português brasileiro"></a>
  <a href="CHANGELOG.en-US.md"><img src="assets/support/flag-en-us.svg" width="36" height="24" alt="English (United States)" title="English (United States)"></a>
  <a href="CHANGELOG.es-AR.md"><img src="assets/support/flag-es-ar.svg" width="36" height="24" alt="Español (Argentina)" title="Español (Argentina)"></a>
</p>

# 1.4.0 — 2026-12-02

`perguntar()` ganha `opcoes` e `autocomplete`. Com `opcoes` (lista de textos, números ou `{ valor, rotulo }`), o diálogo mostra um seletor e devolve o `valor` original da opção escolhida; `valor` marca a opção inicial por igualdade estrita, e sem ela vale a primeira. `autocomplete` grava o atributo do HTML no campo ou no seletor. Lista vazia, opção sem `valor` (ou com `null`/`undefined`), valor composto sem `rotulo` ou `autocomplete` inválido rejeitam com `TypeError`. Cancelar, `Esc`, X e `AbortSignal` continuam devolvendo `null`; minimizar e restaurar devolvem o foco ao seletor, e Enter no seletor envia. O CSS exportado passa a estilizar `select` como o campo. Sem as opções novas, nada muda.

# 1.3.0 — 2026-11-18

Nova opção `aoFechar` em `confirmar()`: valor devolvido quando a pessoa fecha o diálogo sem responder (`Esc`, X ou clique fora). O botão Cancelar continua devolvendo `false` como resposta explícita. O cancelamento por `AbortSignal` (já abortado, aberto, minimizado ou na fila) também devolve `aoFechar`. O padrão `false` preserva o comportamento anterior; use `aoFechar: null` para distinguir "dispensou" de "não". `perguntar()` e `avisar()` não mudam. Testes com DOM mínimo sintético cobrem os dois casos.

# 1.2.0 — 2026-10-07

## 1.2.1 — 2026-10-07

Identidade Rdraim, apresentação gráfica, revisão de compatibilidade e guarda do histórico mais eficiente. API de runtime preservada.

As funções aceitam `signal: AbortSignal`. Cancelamento retorna `null` em perguntar, `false` em confirmar e `undefined` em avisar; funciona aberto, minimizado e na fila. Use AbortController na desmontagem de uma página.

# 1.1.0 — 2026-10-07

Modal nativo, fila, nomes acessíveis, temas e minimizar/restaurar sem perder campos.

Documentação PT-BR/EN-US, apoio voluntário ainda sem canal de pagamento e verificações de publicação.
