/** Async dialogs with native modal isolation, queued to preserve focus. */
export const CSS = `
.avisar-caixa{box-sizing:border-box;background:var(--avisar-fundo,#fff);color:var(--avisar-texto,#111827);width:min(420px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;border:0;border-radius:12px;padding:20px;font:15px/1.5 system-ui,sans-serif;box-shadow:0 10px 40px #0004}
.avisar-caixa::backdrop{background:#0007}.avisar-caixa h2{font-size:17px;margin:0 64px 8px 0;overflow-wrap:anywhere}.avisar-caixa p{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 14px}
.avisar-caixa input,.avisar-caixa select{box-sizing:border-box;width:100%;padding:9px 10px;font:inherit;background:inherit;color:inherit;border:1px solid #94a3b8;border-radius:6px;margin:6px 0 14px}
.avisar-acoes{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.avisar-btn{font:inherit;background:transparent;color:inherit;border:1px solid #94a3b8;border-radius:6px;padding:8px 12px;cursor:pointer}.avisar-btn.ok{background:#1d4ed8;color:white;border:0}.avisar-btn.perigo{background:#b91c1c;color:white;border:0}
.avisar-controles{position:absolute;top:12px;right:12px;display:flex;gap:4px}.avisar-icone{border:0;background:transparent;color:inherit;font:20px system-ui;width:28px;height:28px;cursor:pointer}.avisar-icone.fechar{color:#b91c1c}
.avisar-restaurar{position:fixed;bottom:12px;right:12px;z-index:9999;background:#1d4ed8;color:white;border:0;border-radius:6px;padding:10px 14px;font:14px system-ui;max-width:calc(100vw - 24px);overflow-wrap:anywhere;cursor:pointer}
.avisar-caixa :focus-visible,.avisar-restaurar:focus-visible{outline:3px solid #d97706;outline-offset:3px}
.avisar-caixa[data-tema=escuro]{--avisar-fundo:#1e293b;--avisar-texto:#f1f5f9;color-scheme:dark}.avisar-caixa[data-tema=escuro] .fechar{color:#fca5a5}.avisar-caixa[data-tema=claro]{--avisar-fundo:#fff;--avisar-texto:#111827;color-scheme:light}
@media(prefers-color-scheme:dark){.avisar-caixa:not([data-tema=claro]){--avisar-fundo:#1e293b;--avisar-texto:#f1f5f9;color-scheme:dark}.avisar-caixa:not([data-tema=claro]) .fechar{color:#fca5a5}}
`;
let fila = Promise.resolve();
let proximoId = 0;
// Respostas internas: "Cancelar" é uma resposta explícita; fechar (Esc, X, clique fora, AbortSignal) é dispensar.
const RESPOSTA_CANCELAR = Symbol('avisar.cancelar');
const RESPOSTA_FECHAR = Symbol('avisar.fechar');
const respostaFechar = (o) => (RESPOSTA_FECHAR in o ? o[RESPOSTA_FECHAR] : null);
function elemento(tag, texto, classe) {
  const el = document.createElement(tag);
  if (texto != null) el.textContent = String(texto);
  if (classe) el.className = classe;
  return el;
}
function botao(texto, classe, acao) {
  const el = elemento('button', texto, classe);
  el.type = 'button'; el.addEventListener('click', acao);
  return el;
}
// Opções do seletor: texto/número viram { valor, rotulo }. Em objeto, `valor` não
// pode ser null/undefined (seria igual a cancelar), e valor que não é texto nem
// número exige `rotulo` (senão a tela mostraria "[object Object]").
function normalizarOpcoes(opcoes) {
  if (!Array.isArray(opcoes) || opcoes.length === 0) throw new TypeError('opcoes precisa ser uma lista não vazia');
  return opcoes.map((op) => {
    if (typeof op === 'string' || typeof op === 'number') return { valor: op, rotulo: String(op) };
    if (op && typeof op === 'object' && op.valor != null) {
      const simples = typeof op.valor === 'string' || typeof op.valor === 'number' || typeof op.valor === 'boolean';
      if (op.rotulo == null && !simples) throw new TypeError('opção com valor composto precisa de rotulo');
      return { valor: op.valor, rotulo: String(op.rotulo ?? op.valor) };
    }
    throw new TypeError('cada opção precisa ser texto, número ou { valor, rotulo }, com valor definido');
  });
}
// Tokens do atributo autocomplete do HTML (ex.: "email", "off", "section-x shipping street-address").
const AUTOCOMPLETE = /^[A-Za-z0-9-]+(?: [A-Za-z0-9-]+)*$/;
function abrir(o) {
  const dispensado = respostaFechar(o);
  if (o.signal?.aborted) return Promise.resolve(dispensado);
  if (typeof document === 'undefined') return Promise.reject(new Error('avisar precisa de um navegador com DOM'));
  const resultado = fila.then(() => executar(o));
  fila = resultado.catch(() => {});
  if (o.signal) {
    let abortar;
    const cancelado = new Promise((resolve) => {
      abortar = () => resolve(dispensado);
      o.signal.addEventListener('abort', abortar, { once: true });
      if (o.signal.aborted) abortar();
    });
    return Promise.race([resultado, cancelado]).finally(() => o.signal.removeEventListener('abort', abortar));
  }
  return resultado;
}
function executar({ titulo = 'Aviso / Notice', texto = '', campo = false, confirmar = 'OK', cancelar = null, perigo = false, valor = '', tema = 'auto', nonce, injetarCSS = true, minimizar = true, rotuloCampo = texto || titulo, opcoes = null, autocomplete = null, signal,[RESPOSTA_CANCELAR]: respostaCancelar = null, [RESPOSTA_FECHAR]: dispensado = null }) {
  if (signal?.aborted) return dispensado;
  const lista = campo && opcoes != null ? normalizarOpcoes(opcoes) : null;
  if (campo && autocomplete != null && !(typeof autocomplete === 'string' && AUTOCOMPLETE.test(autocomplete))) throw new TypeError('autocomplete inválido');
  if (injetarCSS && !document.querySelector('style[data-avisar]')) {
    const estilo = elemento('style', CSS); estilo.dataset.avisar = '';
    if (nonce) estilo.nonce = nonce;
    document.head.append(estilo);
  }
  const anterior = document.activeElement;
  const dialogo = elemento('dialog', null, 'avisar-caixa');
  if (typeof dialogo.showModal !== 'function') throw new Error('navegador sem suporte a dialog.showModal');
  if (tema !== 'auto') {
    if (!['claro', 'escuro'].includes(tema)) throw new TypeError('tema inválido');
    dialogo.dataset.tema = tema;
  }
  const id = `avisar-${++proximoId}`;
  const tituloEl = elemento('h2', titulo); tituloEl.id = `${id}-titulo`;
  const mensagem = elemento('p', texto); mensagem.id = `${id}-texto`;
  dialogo.setAttribute('aria-labelledby', tituloEl.id);
  dialogo.setAttribute('aria-describedby', mensagem.id);
  dialogo.setAttribute('aria-modal', 'true');
  const form = elemento('form'); form.append(tituloEl, mensagem);
  let input;
  if (lista) {
    // Seletor: o value de cada <option> é o índice; a resposta é o `valor` original.
    input = elemento('select');
    lista.forEach((op, i) => { const el = elemento('option', op.rotulo); el.value = String(i); input.append(el); });
    input.value = String(Math.max(0, lista.findIndex((op) => op.valor === valor)));
  } else if (campo) {
    input = elemento('input'); input.type = 'text'; input.value = String(valor);
  }
  if (input) {
    if (autocomplete != null) input.setAttribute('autocomplete', autocomplete);
    input.setAttribute('aria-label', String(rotuloCampo)); form.append(input);
  }
  const acoes = elemento('div', null, 'avisar-acoes');
  const controles = elemento('div', null, 'avisar-controles');
  let restaurar, resolvido = false;
  return new Promise((resolve, reject) => {
    const fechar = (resultado) => {
      if (resolvido) return;
      resolvido = true; signal?.removeEventListener('abort', abortar);
      dialogo.close(); dialogo.remove(); restaurar?.remove();
      if (anterior?.isConnected && typeof anterior.focus === 'function') anterior.focus();
      resolve(resultado);
    };
    const abortar = () => fechar(dispensado);
    const fecharBtn = botao('×', 'avisar-icone fechar', () => fechar(dispensado));
    fecharBtn.title = 'Fechar / Close'; fecharBtn.setAttribute('aria-label', fecharBtn.title);
    if (minimizar) {
      const min = botao('_', 'avisar-icone', () => {
        dialogo.close();
        restaurar = botao(`Restaurar / Restore: ${titulo}`, 'avisar-restaurar', () => {
          restaurar.remove(); dialogo.showModal(); (input || ok).focus();
        });
        document.body.append(restaurar); restaurar.focus();
      });
      min.title = 'Minimizar / Minimize'; min.setAttribute('aria-label', min.title); controles.append(min);
    }
    controles.append(fecharBtn);
    if (cancelar) acoes.append(botao(cancelar, 'avisar-btn', () => fechar(respostaCancelar)));
    const ok = elemento('button', confirmar, `avisar-btn ${perigo ? 'perigo' : 'ok'}`); ok.type = 'submit';
    acoes.append(ok); form.append(acoes); dialogo.append(controles, form);
    const enviar = () => fechar(lista ? (lista[Number(input.value)] ?? lista[0]).valor : input ? input.value : true);
    form.addEventListener('submit', (ev) => { ev.preventDefault(); enviar(); });
    // Enter num <select> não envia o formulário por padrão (o envio implícito é do campo de texto).
    if (lista) input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); enviar(); } });
    dialogo.addEventListener('cancel', (ev) => { ev.preventDefault(); fechar(dispensado); });
    dialogo.addEventListener('click', (ev) => {
      const r = dialogo.getBoundingClientRect();
      if (cancelar && ev.target === dialogo && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)) fechar(dispensado);
    });
    try {
      signal?.addEventListener('abort', abortar, { once: true });
      document.body.append(dialogo); dialogo.showModal(); (input || ok).focus();
    } catch (erro) {
      signal?.removeEventListener('abort', abortar);
      dialogo.remove(); restaurar?.remove(); reject(erro);
    }
  });
}
export function avisar(texto, opcoes = {}) { return abrir({ ...opcoes, texto, campo: false, cancelar: null }).then(() => undefined); }
export function confirmar(opcoes = {}) {
  const o = typeof opcoes === 'string' ? { texto: opcoes } : opcoes;
  // aoFechar: valor devolvido ao dispensar (Esc, X, clique fora, AbortSignal); padrão false mantém o retorno antigo.
  const aoFechar = o.aoFechar === undefined ? false : o.aoFechar;
  return abrir({ ...o, campo: false, cancelar: o.cancelar || 'Cancelar', confirmar: o.confirmar || 'Confirmar', [RESPOSTA_CANCELAR]: false, [RESPOSTA_FECHAR]: aoFechar })
    .then((r) => (r === true || r === false ? r : aoFechar));
}
export function perguntar(opcoes = {}) {
  const o = typeof opcoes === 'string' ? { texto: opcoes } : opcoes;
  return abrir({ ...o, campo: true, cancelar: o.cancelar || 'Cancelar', confirmar: o.confirmar || 'OK' });
}
export default avisar;
