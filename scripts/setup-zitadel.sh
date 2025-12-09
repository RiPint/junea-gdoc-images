#!/bin/bash
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

ZITADEL_URL="http://localhost:8085"

echo -e "${YELLOW}Setting up Zitadel for local development...${NC}"
echo ""

# Wait for Zitadel to be ready
echo "Waiting for Zitadel API to be ready..."
MAX_ATTEMPTS=90
ATTEMPT=0
until curl -s "${ZITADEL_URL}/debug/ready" > /dev/null 2>&1; do
  ATTEMPT=$((ATTEMPT + 1))
  if [ $ATTEMPT -ge $MAX_ATTEMPTS ]; then
    echo -e "${RED}Timeout waiting for Zitadel to start${NC}"
    echo "Check logs with: docker compose logs zitadel"
    exit 1
  fi
  sleep 2
  echo "  Waiting for API... ($ATTEMPT/$MAX_ATTEMPTS)"
done

echo -e "${GREEN}Zitadel API is ready!${NC}"

# Wait for login UI to be ready
echo "Waiting for Login UI to be ready..."
ATTEMPT=0
until curl -s "${ZITADEL_URL}/ui/v2/login" > /dev/null 2>&1; do
  ATTEMPT=$((ATTEMPT + 1))
  if [ $ATTEMPT -ge 30 ]; then
    echo -e "${YELLOW}Login UI taking longer than expected, but API is ready${NC}"
    break
  fi
  sleep 2
  echo "  Waiting for Login UI... ($ATTEMPT/30)"
done

echo -e "${GREEN}Zitadel is ready!${NC}"
echo ""
echo "=================================="
echo -e "${GREEN}ZITADEL SETUP COMPLETE${NC}"
echo "=================================="
echo ""
echo -e "${CYAN}Console URL:${NC} ${ZITADEL_URL}/ui/console"
echo -e "${CYAN}Login:${NC} admin@junea.localhost / RootPassword1!"
echo ""
echo -e "${YELLOW}Manual Setup Required:${NC}"
echo ""
echo "1. Open ${ZITADEL_URL}/ui/console"
echo "2. Login with: admin@junea.localhost / RootPassword1!"
echo "3. Go to: Projects → Create → Name: 'Junea'"
echo "4. In the project: Applications → New → Web"
echo "5. Configure:"
echo "   - Name: Junea Website"
echo "   - Redirect URIs:"
echo "     http://localhost:3000/api/auth/callback/zitadel"
echo "     http://localhost:3001/api/auth/callback/zitadel"
echo "   - Post Logout URIs:"
echo "     http://localhost:3000"
echo "     http://localhost:3001"
echo "6. Save and copy Client ID + Client Secret"
echo ""
echo "Then add to your service .env.local:"
echo ""
echo -e "${YELLOW}# Zitadel Authentication${NC}"
echo "AUTH_ZITADEL_ISSUER=${ZITADEL_URL}"
echo "AUTH_ZITADEL_CLIENT_ID=<your-client-id>"
echo "AUTH_ZITADEL_CLIENT_SECRET=<your-client-secret>"
echo "AUTH_SECRET=$(openssl rand -base64 32)"
echo ""
echo "=================================="
