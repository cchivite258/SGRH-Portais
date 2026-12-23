# Referência SGRH

Origem: `SGRH-MDHRM-dev`. Copiar o comportamento, não duplicar o template inteiro para dentro dos portais.

## Pastas

```
src/app/http/axios.ts
src/app/http/httpServiceProvider.ts
src/app/http/services/<domínio>/<nome>Service.ts
src/app/locales/pt.json
src/app/locales/en.json
src/app/common/components/listing/ListingPageShell.vue
src/app/common/components/DataTableServer.vue
src/app/common/components/Status.vue
src/app/common/amountFormate.ts
src/app/permissions/constants.ts
src/components/<funcionalidade>/{list,create,view,shared,types.ts}
src/store/<funcionalidade>/
src/layouts/Default.vue
src/router/routes.ts
```

`Default.vue` monta `LeftSideBar`, `TopBar`, `v-main` e o rodapé. O menu usa `$t('t-' + label)`.

## Listagem

O exemplo vivo é `src/components/serviceProvider/list/Listing.vue`.

1. A página pede os dados ao store (`fetch…(page - 1, itemsPerPage, sortKey, order)`). A API é de base zero.
2. `ListingPageShell` recebe título, subtítulo, rótulo da acção e `actionTo`.
3. `DataTableServer` emite `load-items`. O corpo da tabela é um slot.
4. `Status` mostra disponibilidade. `ListMenuWithIcon` mostra ver, editar e apagar, cada um filtrado pela permissão.
5. Apagar abre `RemoveItemConfirmationDialog` e só então chama o serviço.

## Cores

| Token | Valor |
| --- | --- |
| Azul / colaborador | `#3762ea` |
| Teal / clínica | `#4ab0c1` |
| Sucesso | `#2dcb73` |
| Aviso | `#f6b749` |
| Erro | `#ff6c6c` |
| Tinta | `#1e1a22` |
| Linha | `#e9ebec` |
| Apoio | `#eef0f7` |
| Fundo da aplicação | `#f7f7f7` |

Fonte do SGRH: Poppins. Sombra de cartão: `rgba(0, 0, 0, 0.06) 0px 2px 4px -1px`.

## Portais, nesta fase

- Colaborador em `src/portalColaborador`. Clínica em `src/portalClinica`.
- O store reactivo é a costura da API. `submitRequest` e `submitInvoice` são os pontos que um serviço vai substituir.
- Cobertura `suspenso` não pode gerar factura ao plano.
- Não voltar a meter estes portais dentro do repositório SGRH.
