# SIGRH Portais

Front-end dos portais de assistência médica, separado do SGRH.

- Colaborador: plano, cobertura, pedidos de reembolso e facturas da rede.
- Clínica: elegibilidade, facturas e pagamentos.

O portal do colaborador lê a API em `VITE_BASE_URL` através de `src/app/http`. O store (`src/portalColaborador/data/store.ts`) é a costura: as páginas não chamam HTTP. O portal da clínica continua com dados locais em `src/portalClinica/data/store.ts`.

```bash
yarn
yarn dev
```

O servidor de desenvolvimento abre em [http://localhost:5174](http://localhost:5174).

- Escolha: [http://localhost:5174](http://localhost:5174)
- Colaborador: [http://localhost:5174/colaborador/entrar](http://localhost:5174/colaborador/entrar) — `helena.macuacua@sigrh.mz` / `demo`
- Clínica: [http://localhost:5174/clinica/entrar](http://localhost:5174/clinica/entrar) — `saolucas@sigrh.mz` / `demo`
