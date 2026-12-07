# Nova Intranet Senac

Portal interno do Senac Pernambuco para consultar ramais, acessar sistemas e documentos e acompanhar o calendário corporativo. A aplicação usa React, Node.js com Express e SQL Server.

## Como rodar localmente

Você precisa do Node.js 20 ou superior com npm e de acesso a um banco SQL Server de desenvolvimento. Para usar o login e os recursos que dependem da API, solicite à equipe de TI um banco com o esquema da intranet e uma conta de teste. As migrações do repositório pressupõem que o esquema base já existe.

No GitHub, baixe o projeto em **Code → Download ZIP**, extraia o arquivo e abra dois terminais nas pastas que contém `backend` e `frontend`. Se já clonou o repositório, use a pasta clonada.

### 1. Inicie o backend

Crie o arquivo `.env` dentro da pasta `backend` com o conteúdo abaixo. Ajuste o host, a porta e os dados conforme o seu SQL Server. Escolha dois valores secretos diferentes para o JWT.

NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000

SQLSERVER_HOST=localhost

SQLSERVER_PORT=1433

SQLSERVER_DATABASE=SENAC_Intranet

SQLSERVER_USER=seu_usuario

SQLSERVER_PASSWORD=sua_senha

JWT_ACCESS_SECRET=senha_segredo_de_acesso

JWT_REFRESH_SECRET=senha_segredo_de_renovacao

Abra o outro terminal na pasta do projeto e execute:

cd backend

npm i

npm run dev

Acesse [localhost:4000/api/health](http://localhost:4000/api/health) para conferir a conexão com o banco.

### 2. Inicie o frontend

Crie o arquivo `.env` na pasta `frontend` com esta linha.

VITE_API_BASE=http://localhost:4000

Abra o outro terminal na pasta do projeto e execute:

cd frontend

npm i

npm run dev

Abra [localhost:3000](http://localhost:3000) no navegador. Para parar a aplicação, use `Ctrl+C` nos dois terminais.

[Guia de manutenção](docs/MAINTENANCE.md) · [Instruções de deploy](DEPLOY_INSTRUCTIONS.md)

Projeto de uso interno do Senac Pernambuco.
