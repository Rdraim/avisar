import { test } from 'node:test';
import assert from 'node:assert/strict';

// DOM mínimo e sintético: só o que o diálogo usa (sem dependências).
class Elemento {
  constructor(tag) {
    this.tagName = tag.toUpperCase(); this.filhos = []; this.pai = null; this.ouvintes = {};
    this.dataset = {}; this.atributos = {}; this.textContent = ''; this.className = ''; this.open = false;
  }
  append(...filhos) { for (const f of filhos) { f.remove(); f.pai = this; this.filhos.push(f); } }
  remove() { if (this.pai) { this.pai.filhos = this.pai.filhos.filter((f) => f !== this); this.pai = null; } }
  get isConnected() { let p = this; while (p.pai) p = p.pai; return p === raiz; }
  setAttribute(k, v) { this.atributos[k] = String(v); }
  addEventListener(tipo, fn) { (this.ouvintes[tipo] ||= []).push(fn); }
  removeEventListener(tipo, fn) { this.ouvintes[tipo] = (this.ouvintes[tipo] || []).filter((f) => f !== fn); }
  disparar(tipo, extra = {}) {
    const ev = { type: tipo, target: this, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...extra };
    for (const fn of [...(this.ouvintes[tipo] || [])]) fn(ev);
    return ev;
  }
  focus() { globalThis.document.activeElement = this; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  getBoundingClientRect() { return { left: 100, right: 500, top: 100, bottom: 400 }; }
  *descendentes() { for (const f of this.filhos) { yield f; yield* f.descendentes(); } }
}
const raiz = new Elemento('html');
const head = new Elemento('head');
const body = new Elemento('body');
raiz.append(head, body);
globalThis.document = {
  head, body, activeElement: body,
  createElement: (tag) => new Elemento(tag),
  querySelector: (sel) => (sel === 'style[data-avisar]' ? head.filhos.find((f) => f.tagName === 'STYLE' && 'avisar' in f.dataset) || null : null),
};

const { perguntar, confirmar, CSS } = await import('../src/index.js');

async function dialogoAberto() {
  for (let i = 0; i < 50; i++) {
    const d = body.filhos.find((f) => f.tagName === 'DIALOG' && f.open);
    if (d) return d;
    await new Promise((r) => setImmediate(r));
  }
  throw new Error('diálogo não abriu');
}
const achar = (d, pred) => [...d.descendentes()].find(pred);
const enviar = (d) => achar(d, (e) => e.tagName === 'FORM').disparar('submit');

test('opcoes: mostra um seletor com os rótulos e devolve o valor original', async () => {
  const p = perguntar({ titulo: 'Unidade', opcoes: [{ valor: 10, rotulo: 'Sede' }, { valor: { id: 2 }, rotulo: 'Unidade 2' }, 'Outra'] });
  const d = await dialogoAberto();
  const sel = achar(d, (e) => e.tagName === 'SELECT');
  assert.ok(sel, 'seletor criado');
  assert.equal(achar(d, (e) => e.tagName === 'INPUT'), undefined, 'sem campo de texto');
  assert.deepEqual(sel.filhos.map((o) => [o.value, o.textContent]), [['0', 'Sede'], ['1', 'Unidade 2'], ['2', 'Outra']]);
  assert.equal(sel.value, '0', 'primeira opção por padrão');
  assert.equal(document.activeElement, sel, 'foco no seletor');
  sel.value = '1';
  enviar(d);
  assert.deepEqual(await p, { id: 2 });
});

test('opcoes: `valor` escolhe a opção inicial (igualdade estrita)', async () => {
  const p = perguntar({ opcoes: [1, 2, 3], valor: 3 });
  const d = await dialogoAberto();
  assert.equal(achar(d, (e) => e.tagName === 'SELECT').value, '2');
  enviar(d);
  assert.equal(await p, 3);
  const q = perguntar({ opcoes: [1, 2, 3], valor: '3' });
  const d2 = await dialogoAberto();
  assert.equal(achar(d2, (e) => e.tagName === 'SELECT').value, '0', '"3" não é 3');
  enviar(d2);
  assert.equal(await q, 1);
});

test('opcoes: Cancelar, Esc e X devolvem null como no campo de texto', async () => {
  for (const fechar of [
    (d) => achar(d, (e) => e.tagName === 'BUTTON' && e.className === 'avisar-btn').disparar('click'),
    (d) => d.disparar('cancel'),
    (d) => achar(d, (e) => e.className === 'avisar-icone fechar').disparar('click'),
  ]) {
    const p = perguntar({ opcoes: ['a', 'b'] });
    fechar(await dialogoAberto());
    assert.equal(await p, null);
  }
});

test('opcoes: minimizar e restaurar devolvem o foco ao seletor', async () => {
  const p = perguntar({ titulo: 'Unidade', opcoes: ['a', 'b'] });
  const d = await dialogoAberto();
  const sel = achar(d, (e) => e.tagName === 'SELECT');
  achar(d, (e) => e.className === 'avisar-icone' && e.textContent === '_').disparar('click');
  body.filhos.find((f) => f.className === 'avisar-restaurar').disparar('click');
  assert.equal(document.activeElement, sel);
  sel.value = '1';
  enviar(d);
  assert.equal(await p, 'b');
});

test('opcoes inválidas rejeitam com TypeError', async () => {
  const invalidas = [[], 'a', [null], [{ rotulo: 'sem valor' }], [{ valor: null, rotulo: 'nulo' }],
    [{ valor: undefined, rotulo: 'indefinido' }], [{ valor: { id: 1 } }]];
  for (const opcoes of invalidas) {
    await assert.rejects(perguntar({ opcoes }), TypeError, JSON.stringify(opcoes));
  }
  assert.equal(body.filhos.some((f) => f.tagName === 'DIALOG'), false, 'nada fica aberto');
});

test('opcoes: Enter no seletor envia, como Enter no campo de texto', async () => {
  const p = perguntar({ opcoes: ['a', 'b'] });
  const d = await dialogoAberto();
  const sel = achar(d, (e) => e.tagName === 'SELECT');
  sel.value = '1';
  const ev = sel.disparar('keydown', { key: 'Enter', isComposing: false });
  assert.equal(ev.defaultPrevented, true);
  assert.equal(await p, 'b');

  const q = perguntar({ opcoes: ['a', 'b'] });
  const d2 = await dialogoAberto();
  const sel2 = achar(d2, (e) => e.tagName === 'SELECT');
  sel2.disparar('keydown', { key: 'ArrowDown' });
  sel2.disparar('keydown', { key: 'Enter', isComposing: true });
  assert.equal(d2.open, true, 'outras teclas e composição não enviam');
  d2.disparar('cancel');
  assert.equal(await q, null);
});

test('opcoes: booleano e valor composto com rótulo são aceitos', async () => {
  const p = perguntar({ opcoes: [{ valor: false, rotulo: 'Não' }, { valor: true }] });
  const d = await dialogoAberto();
  const sel = achar(d, (e) => e.tagName === 'SELECT');
  assert.deepEqual(sel.filhos.map((o) => o.textContent), ['Não', 'true']);
  enviar(d);
  assert.equal(await p, false, 'false é resposta, não cancelamento');
});

test('autocomplete: vai para o campo de texto e para o seletor', async () => {
  const p = perguntar({ texto: 'E-mail', autocomplete: 'email' });
  const d = await dialogoAberto();
  const input = achar(d, (e) => e.tagName === 'INPUT');
  assert.equal(input.atributos.autocomplete, 'email');
  input.value = 'pessoa@example.test';
  enviar(d);
  assert.equal(await p, 'pessoa@example.test');

  const q = perguntar({ opcoes: ['BR', 'AR'], autocomplete: 'shipping country' });
  const d2 = await dialogoAberto();
  assert.equal(achar(d2, (e) => e.tagName === 'SELECT').atributos.autocomplete, 'shipping country');
  enviar(d2);
  assert.equal(await q, 'BR');
});

test('autocomplete: ausente não grava o atributo; inválido rejeita com TypeError', async () => {
  const p = perguntar({ texto: 'Nome' });
  const d = await dialogoAberto();
  assert.equal('autocomplete' in achar(d, (e) => e.tagName === 'INPUT').atributos, false);
  enviar(d);
  assert.equal(await p, '');
  for (const autocomplete of ['', ' email', 'e"mail', 'a  b', 5]) {
    await assert.rejects(perguntar({ autocomplete }), TypeError, String(autocomplete));
  }
});

test('confirmar ignora opcoes e autocomplete; CSS cobre o seletor', async () => {
  const p = confirmar({ texto: 'fixture', opcoes: ['a'], autocomplete: '???' });
  const d = await dialogoAberto();
  assert.equal(achar(d, (e) => e.tagName === 'SELECT' || e.tagName === 'INPUT'), undefined);
  enviar(d);
  assert.equal(await p, true);
  assert.match(CSS, /\.avisar-caixa input,\.avisar-caixa select\{/);
});
