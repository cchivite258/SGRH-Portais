---
name: sgrh-padroes
description: Aplica os padrões do frontend SGRH (SIGRH) aos portais de colaborador e clínica. Usar ao criar ou alterar páginas, layouts, rotas, textos, listagens, formulários, estados, moeda ou a futura ligação à API neste projecto.
---

# Padrões SGRH nos portais

O SGRH é a referência. Os portais não inventam um segundo sistema visual nem uma segunda forma de organizar o código. A paleta, o Vuetify, o português europeu e a separação página / store / serviço vêm de `SGRH-MDHRM-dev`.

Enquanto a API não estiver ligada, os dados de demonstração ficam no store do portal (`src/portalColaborador/data/store.ts` e `src/portalClinica/data/store.ts`). A página não fala com HTTP. Quando a integração chegar, o store passa a chamar um serviço; a página mantém-se.

## Código

- Vue 3 com `<script lang="ts" setup>`. Alias `@` para `src`.
- Páginas novas: aspas duplas e sem ponto e vírgula, como `src/components/serviceProvider/list/Listing.vue` no SGRH.
- Texto visível em português europeu: Factura, seleccione, contacto, telemóvel. Chaves de i18n com prefixo `t-`, locale por omissão `pt`, par `src/app/locales/pt.json` e `en.json`. Na página, `useI18n().t` ou `$t`. O selector PT/EN fica em `PortalBar.vue`; labels vindos do store usam chaves `t-*` e apresentam-se com `$t(...)`.
- Comentários só quando o motivo não é óbvio, em português.
- Uma funcionalidade por pasta: `list`, `create` ou `view`, `shared` e `types.ts`. Infra comum em `src/app` (http, locales, UI partilhada). UI reutilizável em `src/app/ui`: tipos (`Tone`, `NavItem`), utils (`money`, `formatDate`, `matchSearch`), composables (`useMenuFilter`, `usePagination`) e componentes (`StatusPill`, `UiButton`, `PageHeader`, `EmptyState`, `Callout`, `MenuSearch`, `NavIcon`, `AdvancedSearch`, `ListingPagination`) exportados por `@/app/ui`. Listagens: filtrar → `usePagination` → tabela com `pageItems` + `ListingPagination` (resumo «A mostrar X-Y de Z», itens por página 5/10/25/50, `v-pagination` compacto). Não duplicar estes em `portalColaborador` / `portalClinica`. Estado de demonstração nos stores dos portais; depois Pinia + serviços HTTP.
- Rotas com `meta.title`. O título do documento é `«título» | Sistema Integrado de Gestao de Recursos Humanos`.
- Acções que mudam dados só aparecem com a permissão correspondente (`usePermissions`, constantes `PERMISSIONS`). Leitura não mostra criar, editar nem apagar.
- Erros de API: `getApiErrorMessages` e `getApiValidationErrors`. Confirmação de sucesso ou falha com vue-toastification e chaves `t-toast-message-*`.
- HTTP só em `src/app/http/services/<domínio>`, através da instância axios de `src/app/http/axios.ts`, registada em `httpServiceProvider.ts`. Componentes não importam axios.

## Ecrã

- Layout do SGRH: barra lateral, barra de topo, `v-main` e rodapé `© SIGRH`. Ícones Phosphor (`ph-plus-circle`, `ph-magnifying-glass`), não um conjunto paralelo.
- Listagem: `ListingPageShell` com título, subtítulo e acção. A acção é `v-btn` `color="secondary"`, texto sem maiúsculas forçadas, ícone à esquerda. A tabela fica dentro de `v-card`. Paginação `v-pagination` compacta, `color="secondary"`. Nos portais, botões de acção (`.btn`, login, Entrar) levam ícone MDI coerente à esquerda (`mdi-login`, `mdi-plus`, `mdi-paperclip`, `mdi-send-outline`, `mdi-magnify`, etc.); «Continuar» usa a seta à direita.
- Tabela: `DataTableServer`. Estado vazio com avatar tonal, `t-search-not-found-message` e uma frase curta para ajustar a pesquisa. Célula principal abre a ficha quando há permissão de ver.
- Estado de registo: componente `Status` (`enabled`, `disabled`, `paid`, `pending`, e os restantes já mapeados). Não criar outro pill se o estado já existe.
- Valores: `amountFormate` (`pt-PT`, duas casas) e o sufixo ` MZN` no texto. Datas `dd/mm/aaaa`.
- Cores do tema, em `src/assets/scss/_variables.scss` do SGRH: azul `#3762ea`, teal `#4ab0c1`, verde `#2dcb73`, amarelo `#f6b749`, vermelho `#ff6c6c`, tinta `#1e1a22`, linha `#e9ebec`, fundo de apoio `#eef0f7`. O colaborador usa o azul; a clínica usa o teal. O resto da cromia é comum. Modo claro e escuro como no SGRH: `data-bs-theme` em `document.documentElement`, preferências em `src/app/preferences.ts` (`localStorage` `sgrh-portais`: tema, locale, `menuExpanded`), temas Vuetify `sgrh` / `sgrhDark`, variáveis CSS em `.portal-colaborador` / `.portal-clinica` e `src/app/portal-mode.css` (fundo escuro `#0f1114`, superfície `#1a1c1f`, linha `#2c2e30`).
- Menu lateral: fundo azul-noite do backoffice (`linear-gradient` `#0b1422` → `#101a2b` → `#0b1523`), texto `#dce7f4`. Ícones em placa 32×32, `border-radius: 10px`, fundo `rgba(83, 142, 204, 0.18)` e cor `#8fc0ff` (clínica: teal `#7ed4e2`). Item activo: linha com gradiente e borda suave; ícone com gradiente sólido e glyph branco. Não voltar a branco. Em desktop (≥961px) o botão da barra de topo alterna expandir/recolher (`preferences.menuExpanded`, classe `is-collapsed` no root do portal, largura ~72px com só ícones). Em ecrãs mais estreitos o mesmo botão abre o drawer off-canvas (`navOpen`). Não colocar «escolher portal» na barra lateral nem no menu do utilizador; a saída é **terminar sessão** (`signOut` em `src/app/session.ts`) e voltar a `/colaborador/entrar` ou `/clinica/entrar`.
- Entrada e login: `/` escolhe o portal (`Entrada.vue`) e cada um tem `/colaborador/entrar` e `/clinica/entrar` (`LoginScreen.vue`, cartão em dois painéis como no SGRH). O `router.beforeEach` em `src/router/index.ts` exige sessão por portal; credenciais demo em `session.ts` até existir `authService`. «Manter sessão» grava em `localStorage`; caso contrário só `sessionStorage` (`sgrh-portais-auth`).
- Barra de topo (`PortalBar.vue` + botão de perfil no shell): mesma ordem do backoffice — bandeira (mz/us em `src/assets/flags`), ecrã inteiro (`mdi-fullscreen`), tema (sol/lua), perfil (`mdi-account-circle-outline`). Sem texto «PT»/«EN» no activator; avisos (sino) ficam no shell dos portais.
- Formulário: validar o passo actual antes de avançar. Mostrar a mensagem no campo. Na revisão, voltar ao primeiro passo inválido. Não submeter cobertura suspensa.

Detalhe de pastas, tokens e o fluxo de uma listagem: [referencia.md](referencia.md).
