<p align="right">
  <a href="COMPATIBILITY.md"><img src="assets/support/flag-pt-br.svg" width="36" height="24" alt="Português brasileiro" title="Português brasileiro"></a>
  <a href="COMPATIBILITY.en-US.md"><img src="assets/support/flag-en-us.svg" width="36" height="24" alt="English (United States)" title="English (United States)"></a>
  <a href="COMPATIBILITY.es-AR.md"><img src="assets/support/flag-es-ar.svg" width="36" height="24" alt="Español (Argentina)" title="Español (Argentina)"></a>
</p>

# Compatibility

No runtime dependencies in the core. CI targets Node.js 22 and 24. Install from Git; this project is not published on npm. Review Releases and pin a tag/commit for integration. Dependency updates require license, engine and consumer test review. A CI badge is not a security certification.

Review: 2026-11-18. ESM · MIT · Node.js >=22.

Version 1.3.0 adds `aoFechar` to `confirmar()` without changing the default: without the option, Cancel, `Esc`, X, a click outside and `AbortSignal` still return `false`. With `aoFechar: null`, the return type becomes `boolean | null`; handle `null` before using the result as a boolean.

[Node.js releases](https://nodejs.org/en/about/previous-releases) · [GitHub Releases](https://github.com/Rdraim/avisar/releases)

Optional packages belong in adapters, not mandatory core dependencies. Verify the pinned version, license and support before integration.

[README](README.en-US.md)

## Select and autocomplete in perguntar (1.4.0, 2026-12-02)

New, optional options with no migration. An `opcoes` property passed to `perguntar` used to be ignored; it now shows the select or rejects with `TypeError`. If you use external CSS with `injetarCSS: false`, include the `.avisar-caixa input,.avisar-caixa select` rule from the `CSS` constant so the select looks like the field.

## Conditional indicators

README badges use local SVGs generated from the official GitHub API. Stars
and Forks appear independently only above zero. Missing releases and pending
or failed CI produce no badge; full results remain in Actions. badges.yml
refreshes after CI, a release, star/fork and every six hours, or manually.
An open page does not change instantly: reload after the automatic commit.
GitHub may delay schedules or disable them after inactivity; check Actions.
Transient API errors stop the update and preserve the last valid block.
The temporary token publishes only README blocks and SVGs, never private data.
