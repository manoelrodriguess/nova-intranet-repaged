# Instrucoes de Deploy - Nova Intranet Senac
    # ==================================================
    
    ## Requisitos
    - Docker e Docker Compose no servidor Linux
    - Acesso ao banco SQL Server (10.9.8.74:1433)
    - DNS configurado: app1.pe.senac.br apontando para o servidor
    
    ## Configuracao do Nginx Externo (no servidor)
    
    Crie ou edite o arquivo /etc/nginx/sites-available/app1.pe.senac.br:
    
    ```nginx
    server {
        listen 443 ssl;
        server_name app1.pe.senac.br;
    
        # SSL config (ajuste os caminhos)
        ssl_certificate     /etc/ssl/certs/app1.pe.senac.br.crt;
        ssl_certificate_key /etc/ssl/private/app1.pe.senac.br.key;
    
        # Nova Intranet
        location /nova-intranet/ {
            proxy_pass http://127.0.0.1:3007/;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
    
            # WebSocket support
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }
    
        location /nova-intranet/api/ {
            proxy_pass http://127.0.0.1:4001/api/;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    
        location /nova-intranet/uploads/ {
            proxy_pass http://127.0.0.1:4001/uploads/;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    
        # Redirecionar /nova-intranet -> /nova-intranet/
        rewrite ^/nova-intranet$ /nova-intranet/ permanent;
    }
    
    server {
        listen 80;
        server_name app1.pe.senac.br;
        return 301 https://$server_name$request_uri;
    }
    ```
    
    ## Deploy rapido (ja com Docker)
    
    ```bash
    # No servidor
    cd /opt/nova-intranet
    git pull
    cp .env.example .env   # editar com credenciais reais
    chmod +x deploy.sh
    ./deploy.sh
    ```
    
    ## Deploy manual
    
    ```bash
    # Construir
    docker compose build
    
    # Subir
    docker compose up -d
    
    # Ver logs
    docker compose logs -f
    
    # Parar
    docker compose down
    ```
    
    ## URLs
    - Frontend: https://app1.pe.senac.br/nova-intranet/
    - API:      https://app1.pe.senac.br/nova-intranet/api/
    - Uploads:  https://app1.pe.senac.br/nova-intranet/uploads/
    