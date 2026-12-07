# Configuração do Nginx para o Nova Intranet
    
    > Documentação de configuração do servidor Nginx para servir o frontend da Nova Intranet sob o subcaminho `/nova-intranet/`.
    
    ## Pré-requisitos
    
    - Nginx instalado no servidor
    - Build do frontend gerado (via `npm run build`)
    - Backend rodando (ex: porta 4000)
    
    ## Estrutura esperada
    
    ```
    /var/www/nova-intranet/  (ou outro diretório de sua escolha)
      └── build/             (conteúdo gerado pelo vite build)
    ```
    
    ## Configuração do Server Block (nginx.conf ou site-enabled)
    
    ```nginx
    server {
        listen 80;
        server_name seu-dominio.com.br;
    
        # Redirecionar HTTP para HTTPS (opcional, recomendado)
        # return 301 https://$host$request_uri;
        #}
    
    # server {
        # listen 443 ssl http2;
        # server_name seu-dominio.com.br;
    
        # SSL certificates (opcional)
        # ssl_certificate     /caminho/para/cert.pem;
        # ssl_certificate_key /caminho/para/key.pem;
    
        # ==========================================
        # Frontend - Nova Intranet (SPA React)
        # ==========================================
        location /nova-intranet/ {
            root /var/www/nova-intranet;
            try_files $uri $uri/ /nova-intranet/index.html;
    
            # Cache de assets estáticos (JS, CSS, imagens)
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }
    
        # ==========================================
        # Backend - API
        # ==========================================
        location /nova-intranet/api/ {
            proxy_pass http://localhost:4000/api/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
    
            # Timeouts
            proxy_connect_timeout 60s;
            proxy_send_timeout    60s;
            proxy_read_timeout    60s;
    
            # Tamanho máximo do corpo da requisição (para uploads)
            client_max_body_size 50M;
        }
    }
    ```
    
    ## Explicação
    
    ### Frontend (SPA React)
    
    - `root` aponta para o diretório onde os arquivos do build foram extraídos
    - `try_files $uri $uri/ /nova-intranet/index.html` — essencial para SPA: qualquer rota que não seja um arquivo real (ex: `/nova-intranet/dashboard`) cai no `index.html`, permitindo que o React Router cuide da navegação
    - O cache de assets estáticos com `expires 1y` evita que o navegador baixe os mesmos arquivos repetidamente
    
    ### Backend (API)
    
    - O proxy reverso encaminha requisições de `/nova-intranet/api/...` para o backend rodando em `localhost:4000`
    - Os cabeçalhos `X-Real-IP`, `X-Forwarded-For` e `X-Forwarded-Proto` são importantes para que o backend saiba o IP real do cliente e o protocolo usado
    - `client_max_body_size 50M` permite upload de arquivos de até 50MB
    
    ## Passo a passo para deploy
    
    1. **Build do frontend**:
       ```bash
       cd /caminho/do/projeto/frontend
       npm run build
       ```
    
    2. **Copiar os arquivos** para o diretório do servidor:
       ```bash
       cp -r build/* /var/www/nova-intranet/build/
       ```
    
    3. **Testar a configuração do Nginx**:
       ```bash
       sudo nginx -t
       ```
    
    4. **Recarregar o Nginx**:
       ```bash
       sudo systemctl reload nginx
       ```
    
    5. **Verificar** acessando: `https://seu-dominio.com.br/nova-intranet/`
    
    ## Variáveis de ambiente relevantes
    
    | Variável | Descrição | Default (produção) |
    |---|---|---|
    | `VITE_API_BASE` | Base URL da API | `/nova-intranet` |
    | `VITE_REQUEST_TIMEOUT` | Timeout das requisições (ms) | `15000` |
    
    > **Nota**: No servidor, as variáveis de ambiente usadas durante o build estão no arquivo `.env.production` do projeto.
    
    ## Troubleshooting
    
    ### Erro 404 ao navegar para rotas internas
    Verifique se o `try_files` está correto: `try_files $uri $uri/ /nova-intranet/index.html;`
    
    ### Erro 502 Bad Gateway
    O backend pode não estar rodando ou a porta no `proxy_pass` está incorreta.
    
    ### Assets (CSS/JS) não carregam
    - Confirme que o `base` no `vite.config.ts` está como `/nova-intranet/`
    - Verifique se os arquivos estão no caminho correto do `root`
    