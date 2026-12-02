<p align="right">
  <a href="README.md"><img src="assets/support/flag-pt-br.svg" width="36" height="24" alt="Português brasileiro" title="Português brasileiro"></a>
  <a href="README.en-US.md"><img src="assets/support/flag-en-us.svg" width="36" height="24" alt="English (United States)" title="English (United States)"></a>
  <a href="README.es-AR.md"><img src="assets/support/flag-es-ar.svg" width="36" height="24" alt="Español (Argentina)" title="Español (Argentina)"></a>
</p>

# avisar

<!-- public-badges:start -->
[![license](assets/support/badge-license.svg)](LICENSE) [![CI](assets/support/badge-ci.svg)](https://github.com/Rdraim/avisar/actions) [![release](assets/support/badge-release.svg)](https://github.com/Rdraim/avisar/releases) [![Git](assets/support/badge-git.svg)](https://github.com/Rdraim/avisar/commits/main)
<!-- public-badges:end -->

Queued Promise-based alert, confirm and prompt dialogs using native HTML dialog behavior.

## Start here

Requires Git and Node.js 22+ for tests. No runtime dependencies. Download the actual repository rather than an unverified same-name npm package.

```sh
git clone https://github.com/Rdraim/avisar.git
cd avisar
npm test
node tools/check-public-content.mjs
```

These imports work from the cloned repository root. To use the module in another project, install a pinned Git tag (v1.4.0) or copy the module while retaining the MIT license. This documentation does not claim an npm registry release.

```js
import { avisar, confirmar, perguntar } from './src/index.js';
await avisar('Saved.', { titulo: 'Notice', tema: 'claro' });
const accepted = await confirmar({ texto: 'Continue?', cancelar: 'Cancel', confirmar: 'Continue' });
const name = await perguntar({ titulo: 'Name', texto: 'Enter a name', valor: '', cancelar: 'Cancel' });
```

## API

`avisar(texto, opcoes)` → Promise<void>; `confirmar(texto | opcoes)` → Promise<boolean> (or the `aoFechar` value when dismissed; `aoFechar` defaults to `false`); `perguntar(texto | opcoes)` → Promise<string | null> (with `opcoes`, the chosen `valor`); `CSS`.

Public function and option names remain in Portuguese for compatibility.

## Behavior and limits

Options: `titulo`, `texto`, `valor`, `confirmar`, `cancelar`, `perigo`, `tema` (auto/claro/escuro), `minimizar`, `rotuloCampo`, `opcoes` and `autocomplete` (perguntar only), `nonce`, `injetarCSS`, `aoFechar` (confirmar only). Requires a modern browser with dialog.showModal. SSR imports work, but interaction without a DOM rejects. Dialogs are queued. Escape/X cancel, Enter submits the form, and native modal behavior traps Tab focus. Minimizing preserves input and releases the page until restored; the Promise stays pending. Text uses textContent. For strict CSP, provide a nonce or external CSS with `injetarCSS: false` (CSS is exported). Customize labels for English. See `examples/index.html`.

## Maintenance

These standalone modules are inspired by work on Nexus, Rodrigo Rodrigues's independent project. They contain no private database, deployment configuration, logs, credentials or user records. Coordinated maintenance means reviewing related changes in the same release cycle, not automatically copying private source files.

## Security and compatibility

Native modal, queue, accessible names, themes and input-preserving minimize/restore.

[Contributing](CONTRIBUTING.en-US.md) · [Security](SECURITY.en-US.md)

MIT © Rodrigo Rodrigues


## Practical use — 1.4.0

`perguntar` accepts `opcoes` to show a select instead of the text field. Each option is a string, a number or `{ valor, rotulo }`; the answer is the original `valor` of the chosen option (any type), and `valor` picks the initial option by strict equality (without it, the first one). `autocomplete` sets the HTML attribute on the field or the select, so the browser can suggest what it already knows:

```js
const unidade = await perguntar({
  titulo: 'Site',
  opcoes: [{ valor: 10, rotulo: 'Headquarters' }, { valor: 20, rotulo: 'Site 2' }],
  valor: 20,
});
const email = await perguntar({ texto: 'E-mail for the receipt', autocomplete: 'email' });
```

Cancel, `Esc`, X and `AbortSignal` still return `null`, and Enter on the select submits the choice, as in the field. An empty list, an option without `valor` (or with `null`/`undefined`), a compound value without `rotulo` or an `autocomplete` outside the token format (letters, digits and hyphens separated by one space) rejects with `TypeError`. Without the two options, `perguntar` works as before.

## Practical use — 1.3.0

In `confirmar`, the Cancel button is an explicit answer and always returns `false`. Closing without answering (`Esc`, X or a click outside) returns the `aoFechar` value, which defaults to `false` — the same result as earlier versions. Pass `aoFechar: null` to tell "dismissed" apart from "no":

```js
const r = await confirmar({ texto: 'Save before leaving?', cancelar: 'Discard', confirmar: 'Save', aoFechar: null });
if (r === true) save();
else if (r === false) discard();
else return; // null: closed without answering, nothing changes
```

## Practical use — 1.2.0

Functions accept `signal: AbortSignal`. Cancellation returns `null` for perguntar, the `aoFechar` value for confirmar (default `false`) and `undefined` for avisar; it works when open, minimized or queued. Use AbortController when a page unmounts.

---

<p align="center">
  <img src="assets/support/banner-en-us.svg" width="960" alt="Open source. A coffee makes a difference. Support Rodrigo Rodrigues’s work.">
</p>

## ☕ Buy me a coffee

Did this project help you solve a problem, learn something new, or take your first steps in development? If you feel like supporting my work, a coffee is a kind way to say thank you.

I’m **Rodrigo Rodrigues**, creator of **Nexus** and these open source projects. Your support helps me set aside time to improve the code, write clearer examples, and keep sharing what I learn.

**Give any amount that feels right to you. Supporting is completely optional — the project remains free under the MIT license.**

<p>
  <a href="#support-via-pix"><img src="assets/support/pix-en-us.svg" width="190" height="44" alt="Support via Pix"></a>
  <a href="https://github.com/Rdraim/avisar/issues/new?title=Feedback%3A%20this%20project%20helped%20me"><img src="assets/support/comment-en-us.svg" width="210" height="44" alt="Leave a comment"></a>
</p>

### Support via Pix

In your banking app, scan the QR code or copy the Pix key below. Choose your amount and check the recipient details before confirming.

<p align="center">
  <img src="assets/support/pix-qr.png" width="260" alt="Original Pix QR code supplied by Rodrigo Rodrigues; the text key below is an alternative.">
</p>

**Pix key**

```text
8875a24e-44d1-4c91-b6bb-62c9f0070955
```

Pix is Brazil’s payment system. If your bank does not support it, you can still help by sharing the project, reporting a bug, improving the documentation, or leaving feedback.

### Your feedback matters, too

[Tell me how the project helped you](https://github.com/Rdraim/avisar/issues/new?title=Feedback%3A%20this%20project%20helped%20me). I’d love to hear what you built, what you learned, and what could be clearer for someone just starting out.

A comment is welcome with or without a donation. Please keep payment receipts, personal details, credentials and private user data out of public Issues.

---

**Thank you for supporting my work and helping me keep building and sharing. ❤️**
