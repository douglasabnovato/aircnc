# ADR-06: Aceitar os alertas de desenvolvimento do Dependabot

- **Status:** O nº 1204 tem correção desde 27/12/2026 (adendo no fim). Até ela chegar à `master`, está à espera do aceite do responsável; antes esta linha dizia "Aceita".
- **Data:** 16/11/2026
- **Numeração:** segue as ADR-01 a ADR-05 da tabela em [`docs/ARQUITETURA.md`](../ARQUITETURA.md#4-adrs).

## Contexto

Em 16/11/2026, às 14:39, `gh api "repos/douglasabnovato/aircnc/dependabot/alerts?state=open&per_page=100"` devolveu 3 alertas abertos, todos em `mobile/package-lock.json`. API (`backend/`) e site (`frontend/`) não têm alerta.

Regra para os alertas, ordem do responsável repassada pelo DG líder em 16/11/2026:

> "Regra geral por ADR. alertas que nao atrapalham a producao, pode passar. os que atrapalham, entender, escolher a melhor estrategia para manter a funcionalidade"

"Produção" aqui é o que roda no site e na API do Render e o JavaScript que o Metro empacota no app. O app é de estudo (N1) e roda no Expo Go; não há build publicado em loja.

## Decisão

| Alerta | Pacote | Severidade | Quem o puxa | Por que não chega à produção |
|---|---|---|---|---|
| #1204 | `minimatch` 10.2.6 (GHSA-g3hv-75wg-m249) | média | `expo` → `@expo/fingerprint` 0.20.16 | O `@expo/fingerprint` calcula o hash do projeto nativo durante o build e na CLI. Não entra no bundle: o mapa de fontes do `npx expo export` não tem nenhum módulo de `minimatch` nem de `@expo/fingerprint`. A correção só existe na versão 11, que o Expo 57 não aceita. |
| #1163 | `deepmerge` 4.3.1 (GHSA-gcqx-w48m-w2h4) | baixa | `jest` → `@jest/core` → `jest-config` | Só roda nos testes (`npm test`), em dependência de desenvolvimento. Não há versão corrigida publicada. |
| #1175 | `glob` (GHSA-3g3m-2fjr-6pw4) | média | `expo` → CLI e config | **Não entra nesta ADR:** foi corrigido na sprint-19 (PR #112, `@expo/fingerprint` 0.20.16 e `glob` 14.0.4). Fecha no merge na `master`. |

Prova, em 16/11/2026, no clone de `developer/sprint-2026-11-19`, pasta `mobile/`, depois de `npm ci`:

- `npm ls minimatch glob deepmerge --all`: `minimatch@10.2.6` só sob `@expo/fingerprint@0.20.16`; `deepmerge@4.3.1` só sob `jest-config@29.7.0`; todo `glob` 9 a 14 está em 14.0.4 (fora da faixa vulnerável).
- `npx expo export --platform android --source-maps`: ok. O mapa de fontes lista 856 módulos; 0 de `minimatch`, 0 de `glob`, 0 de `deepmerge`, 0 de `@expo/fingerprint`, 0 de `jest`. O único arquivo de `@expo/cli` no bundle é `metro-require/require.js`, o carregador de módulos do Metro.
- `npm audit --omit=dev`: 3 moderados, todos na cadeia `expo` → `@expo/fingerprint` → `minimatch`. A correção sugerida é `expo@52`, uma volta de SDK, que o projeto não aceita (ADR-05).

Não se fecha nem se dispensa alerta pela API. Esta ADR só registra a decisão.

## Consequências

- O risco fica no ambiente de quem desenvolve e no CI (CLI do Expo e testes), não no site, na API nem no app empacotado.
- Os alertas #1204 e #1163 seguem abertos no GitHub. O critério 9 do `docs/MVP.md` conta os dois como cobertos por esta ADR.
- A issue #111 fica com esta ADR como resposta à opção 3.

## Quando revisar

- Se `minimatch`, `deepmerge` ou `@expo/fingerprint` passarem a aparecer no mapa de fontes do `npx expo export`.
- Se sair correção sem versão maior (um `@expo/fingerprint` com `minimatch` 11 dentro do Expo 57, ou um `deepmerge` corrigido).
- Na migração para o Expo SDK 58 (#97).

## Adendo de 27/12/2026: o `minimatch` do Expo tem correção

- **O que muda:** `overrides` no `mobile/package.json` põe o `minimatch` 11 no `@expo/fingerprint`. O nº 1204 fecha quando esta versão chegar à `master`, e outro alerta do mesmo pacote fecha junto. Até lá, ele fica **à espera do aceite do responsável**.
- **Origem do registro antigo:** só a regra geral de 16/11/2026. O responsável não aceitou o alerta em particular.
- **Por que dá:** o `@expo/fingerprint` só cria `Minimatch` e chama `match`. Em 27/12/2026, as funções do `@expo/fingerprint` 57 que usam o `minimatch` (`src/utils/Path.ts`), com os 37 padrões padrão dele e mais 6 de exemplo, deram o mesmo resultado em 400 mil caminhos com o 10.2.6 e com o 11.0.26.
- **O risco era baixo:** o código do Expo registra que a falha não se aplica a ele, porque não muda o `optimizationLevel`.
- **Só o CI prova:** a instalação pelo lock e os testes do app. O cálculo do `fingerprint` inteiro não foi rodado.
- **Rever** quando o `@expo/fingerprint` pedir o `minimatch` 11: o `overrides` pode sair. Em 27/12/2026, nem o 0.23.1 pede.
