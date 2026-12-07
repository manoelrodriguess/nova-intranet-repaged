# 🏢 Nova Intranet — Frontend
    
    Aplicação React + Vite da intranet do SENAC, servida sob o prefixo `/nova-intranet/` em produção.
    
    ---
    
    ## 📋 Sumário
    
    - [Requisitos](#requisitos)
    - [Configuração de Ambiente](#configuração-de-ambiente)
      - [Desenvolvimento (localhost)](#desenvolvimento-localhost)
      - [Produção (servidor)](#produção-servidor)
    - [Rodar Localmente](#rodar-localmente)
    - [Build](#build)
    - [Deploy](#deploy)
    - [Configuração do Nginx](#configuração-do-nginx)
    - [Arquitetura de Rotas](#arquitetura-de-rotas)
    - [Testes](#testes)
    
    ---
    
    ## ✅ Requisitos
    
    - Node.js >= 18
    - Backend rodando (API)
    - Nginx (apenas em produção)
    
    ---
    
    ## ⚙️ Configuração de Ambiente
    
    ### 🖥️ Desenvolvimento (localhost)
    
    Crie o arquivo `.env.development` na raiz do `frontend/`:
    
    ```env
    # URL da API para o proxy do Vite (opcional, já configurado no vite.config.ts)
    VITE_API_BASE=http://localhost:4000
    VITE_REQUEST_TIMEOUT=15000
    ```
    
    Em dev o Vite faz proxy de `/api` → `http://localhost:4000` via `vite.config.ts`.
    
    ### 🚀 Produção (servidor)
    
    Crie o arquivo `.env.production` na raiz do `frontend/`:
    
    ```env
    # URL base da API — o Nginx vai fazer proxy de /nova-intranet/api → backend
    VITE_API_BASE=/nova-intranet
    VITE_REQUEST_TIMEOUT=15000
    ```
    
    > ⚠️ **Importante:** Esse arquivo é **obrigatório** para produção. Sem ele, as chamadas API vão para `/api/...` em vez de `/nova-intranet/api/...` e não passarão pelo Nginx corretamente.
    
    ---
    
    ## 🖥️ Rodar Localmente
    
    ```bash
    npm install
    npm run dev
    ```
    
    URL padrão:
    
    ```
    http://localhost:3000
    ```
    
    O servidor de desenvolvimento usa o proxy do Vite para redirecionar `/api/*` para `http://localhost:4000`.
    
    ---
    
    ## 📦 Build
    
    ```bash
    npm run build
    ```
    
    O comando carrega as variáveis do `.env.production` automaticamente e gera os arquivos em:
    
    ```
    build/
    ```
    
    **O que o build produz:**
    - `build/index.html` — entry point do SPA
    - `build/assets/` — JS, CSS e outros arquivos com hash
    - Todos os caminhos de assets são prefixados com `/nova-intranet/`
    
    ---
    
    ## ☁️ Deploy
    
    ### Passo a passo
    
    ```bash
    # 1. Build de produção
    cd frontend
    npm run build
    
    # 2. Enviar build para o servidor
    scp -r build/ usuario@seu-servidor:/var/www/nova-intranet/
    
    # 3. No servidor, ajustar permissões
    chown -R www-data:www-data /var/www/nova-intranet/
    chmod -R 755 /var/www/nova-intranet/
    
    # 4. Testar e recarregar Nginx
    sudo nginx -t
    sudo systemctl reload nginx
    ```
    
    ### Estrutura esperada no servidor
    
    ```
    /var/www/nova-intranet/
    ├── build/
    │   ├── index.html
    │   └── assets/
    │       ├── index-abc123.js
    │       ├── index-xyz456.css
    │       └── ...
    ```
    
    ---
    
    ## 🧩 Configuração do Nginx
    
    ### Arquivo: `/etc/nginx/sites-available/nova-intranet`
    
    ```nginx
    server {
        listen 80;
        server_name intranet.senac.pe.gov.br;
        return 301 https://$host$request_uri;
    }
    
    server {
        listen 443 ssl http2;
        server_name intranet.senac.pe.gov.br;
    
        # ─── SSL ───
        ssl_certificate     /etc/ssl/certs/senac.crt;
        ssl_certificate_key /etc/ssl/private/senac.key;
    
        # ─── Frontend React (arquivos estáticos do build) ───
        location /nova-intranet/ {
            alias /var/www/nova-intranet/build/;
            try_files $uri $uri/ /nova-intranet/index.html;
    
            # Cache de assets com hash (nomes únicos no build)
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }
    
        # ─── Backend API ───
        location /nova-intranet/api/ {
            # Remove o prefixo /nova-intranet/api/ → /api/ para o backend
            rewrite ^/nova-intranet/api(/.*)$ $1 break;
    
            proxy_pass http://127.0.0.1:4000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
    
            # Cookies (necessário para refresh token)
            proxy_set_header Cookie $http_cookie;
            proxy_cookie_path /api /nova-intranet/api;
            proxy_cookie_path / /nova-intranet;
    
            # Timeouts
            proxy_connect_timeout 60s;
            proxy_send_timeout    60s;
            proxy_read_timeout    60s;
        }
    
        # ─── Redirecionar /nova-intranet → /nova-intranet/ ───
        location = /nova-intranet {
            return 301 /nova-intranet/;
        }
    
        # ─── Logs ───
        access_log /var/log/nginx/nova-intranet.access.log;
        error_log  /var/log/nginx/nova-intranet.error.log;
    }
    ```
    
    ### 📝 Explicação dos blocos
    
    | Bloco | O que faz | Por que é necessário |
    |---|---|---|
    | `location /nova-intranet/` | Serve os arquivos estáticos do build | Sem isso o Nginx não encontra os arquivos JS/CSS |
    | `try_files ... /nova-intranet/index.html` | Fallback SPA | **Essencial** — sem ele, rotas como `/nova-intranet/dashboard` retornam 404 |
    | `location ~* \.(js\|css\|...)` | Cache de assets | Melhora performance — arquivos com hash podem ser cacheados para sempre |
    | `location /nova-intranet/api/` | Proxy reverso para o backend | Redireciona chamadas da API para o servidor backend |
    | `rewrite ...` | Remove prefixo do caminho | O backend espera `/api/...` e não `/nova-intranet/api/...` |
    | `proxy_cookie_path` | Reescreve cookies | Garante que o cookie de refresh token funcione no prefixo `/nova-intranet` |
    
    ---
    
    ## 🧭 Arquitetura de Rotas
    
    O projeto usa `react-router-dom` com `BrowserRouter` e `basename` dinâmico:
    
    | Ambiente | URL de acesso | `basename` do Router | `base` do Vite |
    |---|---|---|---|
    | Dev (localhost) | `http://localhost:3000/` | `/` | `/` |
    | Produção (servidor) | `https://intranet.senac.pe.gov.br/nova-intranet/` | `/nova-intranet` | `/nova-intranet/` |
    
    **Isso significa que:**
    - As rotas no código **permanecem como estão** (`/`, `/inicio`, `/dashboard`, etc.)
    - O React Router automaticamente adiciona o prefixo `/nova-intranet` em produção
    - As navegações com `navigate('/dashboard')` funcionam em ambos ambientes
    
    ### Arquivos modificados para suportar ambos ambientes
    
    | Arquivo | Mudança |
    |---|---|
    | `vite.config.ts` | `base` condicional via `command === 'serve' ? '/' : '/nova-intranet/'` |
    | `src/main.tsx` | `BrowserRouter basename` dinâmico via `import.meta.env.BASE_URL` |
    | `src/App.tsx` | `window.location.pathname` → `location.pathname` (do `useLocation()`) |
    | `src/lib/api.ts` | `DEFAULT_API_BASE` = `/nova-intranet` em produção; redirect usa `BASE_URL` |
    | `.env.production` | `VITE_API_BASE=/nova-intranet` |
    
    ---
    
    ## 🧪 Testes
    
    ```bash
    # Testes unitários
    npm run test:unit
    ```
    
    ---
    
    ## 📁 Estrutura do Projeto
    
    ```
    frontend/
    ├── build/                  # Gerado pelo Vite (produção)
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── lib/
    │   │   └── api.ts          # Cliente HTTP com chamadas à API
    │   ├── pages/
    │   ├── App.tsx             # Rotas da aplicação
    │   ├── main.tsx            # Entry point (BrowserRouter)
    │   └── index.css
    ├── .env.development        # Variáveis de ambiente (dev)
    ├── .env.production          # Variáveis de ambiente (produção) ← CRIAR
    ├── index.html
    ├── vite.config.ts          # Configuração do Vite
    └── package.json
    ---
    
    > 📌 **Dica:** Após o deploy, teste acessando `https://intranet.senac.pe.gov.br/nova-intranet/` e verificando se:
    > 1. A página carrega sem erros 404 no console
    > 2. A navegação entre rotas funciona (sem recarregar a página)
    > 3. As chamadas de API chegam ao backend (ex: login)
    