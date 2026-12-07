#!/bin/bash
    # ============================================================
    # Deploy Script - Nova Intranet Senac
    # URL: https://app1.pe.senac.br/nova-intranet/
    # ============================================================
    set -e
    
    echo "=============================="
    echo "  Nova Intranet - Deploy"
    echo "=============================="
    
    # 1. Load environment
    if [ -f .env ]; then
        echo "[OK] Loading .env file..."
        set -a; source .env; set +a
    else
        echo "[WARN] .env file not found. Using defaults."
    fi
    
    # 2. Build and start containers
    echo ""
    echo "[1/4] Building Docker images..."
    docker compose build --no-cache
    
    echo ""
    echo "[2/4] Stopping existing containers..."
    docker compose down
    
    echo ""
    echo "[3/4] Starting containers..."
    docker compose up -d
    
    echo ""
    echo "[4/4] Checking container health..."
    sleep 5
    docker compose ps
    
    echo ""
    echo "=============================="
    echo "  Deploy concluido!"
    echo "  Frontend: http://localhost:${FRONTEND_PORT:-3007}"
    echo "  Backend:  http://localhost:${BACKEND_PORT:-4001}"
    echo "  URL final: https://app1.pe.senac.br/nova-intranet/"
    echo "=============================="
    