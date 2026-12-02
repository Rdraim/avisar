<p align="right">
  <a href="COMPATIBILITY.md"><img src="assets/support/flag-pt-br.svg" width="36" height="24" alt="Português brasileiro" title="Português brasileiro"></a>
  <a href="COMPATIBILITY.en-US.md"><img src="assets/support/flag-en-us.svg" width="36" height="24" alt="English (United States)" title="English (United States)"></a>
  <a href="COMPATIBILITY.es-AR.md"><img src="assets/support/flag-es-ar.svg" width="36" height="24" alt="Español (Argentina)" title="Español (Argentina)"></a>
</p>

# Compatibilidade

Núcleo sem dependências de runtime. Node.js 22 e 24 na CI. Instalação pelo Git; não há pacote deste projeto publicado no npm. Consulte Releases e fixe uma tag/commit ao integrar. Atualizações de dependências exigem análise de licença, engines e testes do consumidor. Um badge de CI não certifica segurança.

Revisão: 2026-11-18. ESM · MIT · Node.js >=22.

A 1.3.0 acrescenta `aoFechar` a `confirmar()` sem mudar o padrão: sem a opção, Cancelar, `Esc`, X, clique fora e `AbortSignal` continuam devolvendo `false`. Com `aoFechar: null`, o tipo de retorno passa a ser `boolean | null`; trate o `null` antes de usar o resultado como booleano.

[Node.js releases](https://nodejs.org/en/about/previous-releases) · [GitHub Releases](https://github.com/Rdraim/avisar/releases)

Pacotes opcionais são adaptadores, não dependências obrigatórias. Verifique a versão fixada, licença e suporte antes da integração.

[README](README.md)

## Seletor e autocomplete no perguntar (1.4.0, 2026-12-02)

Opções novas e opcionais, sem migração. Uma propriedade `opcoes` passada ao `perguntar` antes era ignorada; agora mostra o seletor ou rejeita com `TypeError`. Quem usa CSS externo com `injetarCSS: false` deve incluir a regra `.avisar-caixa input,.avisar-caixa select` da constante `CSS` para o seletor ter a aparência do campo.

## Indicadores condicionais

O README usa SVGs locais gerados a partir da API oficial do GitHub. Stars e
Forks são independentes e só aparecem acima de zero. Release ausente ou CI
pendente/falho não gera badge; os resultados completos permanecem em Actions.
O workflow badges.yml atualiza após CI, release, estrela/fork e a cada seis
horas, além da execução manual. Não há troca instantânea em uma página já
aberta: recarregue após o commit automático. A agenda pode atrasar ou ser
desativada pelo GitHub por inatividade; consulte Actions nesse caso. Falha
transitória da API interrompe a atualização, preservando o último bloco válido.
O token temporário só publica README e SVGs, nunca dados privados.
