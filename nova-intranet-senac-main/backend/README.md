# Backend

API Node.js + Express usando SQL Server.

## Requisitos

- Node.js
- SQL Server acessivel pela rede

## Configuracao

Crie/ajuste o arquivo `.env` na raiz do `backend`:

```env
SQLSERVER_HOST=localhost
SQLSERVER_PORT=1433
SQLSERVER_USER=usuario
SQLSERVER_PASSWORD=senha
SQLSERVER_DATABASE=SENAC_Intranet

JWT_SECRET=troque_este_valor
JWT_REFRESH_SECRET=troque_este_valor
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

UPLOAD_DIR=uploads
NODE_ENV=development
```

## Rodar localmente

```bash
npm install
npm run dev
```

API padrao:

```txt
http://localhost:4000/api
```

Teste rapido:

```txt
GET /api/health
```

## Comandos uteis

```bash
npm start
npm test
npm run seed
npm run seed:notifications
npm run seed:manual-docs
```

## Observacoes

- `uploads/` guarda arquivos enviados pelo sistema; nao apague em ambiente real.
- `migrations/active/` guarda a migration final atual.
- `migrations/archive/` guarda historico e scripts antigos.
- Scripts manuais ficam em `scripts/db/` e `scripts/maintenance/`.
