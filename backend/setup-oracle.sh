#!/bin/bash
# ============================================
# Dishcovery — Oracle XE Setup via Docker
# ============================================
set -e

CONTAINER_NAME="oracle-xe-dishcovery"
ORACLE_PWD="gautam"
PDB_NAME="XEPDB1"

echo "============================================"
echo "  Dishcovery — Oracle XE Docker Setup"
echo "============================================"
echo ""

# 1. Check Docker
if ! command -v docker &>/dev/null; then
  echo "❌ Docker CLI not found."
  echo ""
  echo "Docker Desktop is installed at /Applications/Docker.app"
  echo "but the CLI is not in your PATH."
  echo ""
  echo "👉 Open Docker Desktop from your Applications folder,"
  echo "   wait for it to fully start (whale icon stops animating),"
  echo "   then run this script again."
  echo ""
  echo "If the 'docker' command still isn't found after Docker starts,"
  echo "run this to add it to your PATH:"
  echo '   export PATH="/Applications/Docker.app/Contents/Resources/bin:$PATH"'
  exit 1
fi

# Check Docker is running
if ! docker info &>/dev/null; then
  echo "❌ Docker is installed but not running."
  echo "👉 Open Docker Desktop and wait for it to start, then try again."
  exit 1
fi

echo "✅ Docker is running"
echo ""

# 2. Check if container already exists
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
  echo "Found existing container: ${CONTAINER_NAME}"
  
  if docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "✅ Container is already running"
  else
    echo "Starting stopped container..."
    docker start ${CONTAINER_NAME}
    echo "✅ Container started"
  fi
else
  echo "Pulling Oracle XE 21c image (this may take 5-10 minutes on first run)..."
  echo ""
  
  # Use gvenzl/oracle-xe which supports ARM64 (Apple Silicon)
  docker pull gvenzl/oracle-xe:21-slim
  
  echo ""
  echo "Creating and starting Oracle XE container..."
  
  docker run -d \
    --name ${CONTAINER_NAME} \
    -p 1521:1521 \
    -e ORACLE_PASSWORD=${ORACLE_PWD} \
    -e APP_USER=gautam \
    -e APP_USER_PASSWORD=${ORACLE_PWD} \
    gvenzl/oracle-xe:21-slim
    
  echo "✅ Container created"
fi

echo ""
echo "Waiting for Oracle to be ready (this can take 1-2 minutes on first start)..."
echo ""

# Wait for Oracle to be healthy
MAX_ATTEMPTS=60
ATTEMPT=0
while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
  ATTEMPT=$((ATTEMPT + 1))
  
  # Try connecting
  if docker exec ${CONTAINER_NAME} sh -c 'echo "SELECT 1 FROM DUAL;" | sqlplus -s system/'"${ORACLE_PWD}"'@localhost:1521/XEPDB1' 2>/dev/null | grep -q "1"; then
    echo "✅ Oracle XE is ready!"
    break
  fi
  
  if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
    echo "❌ Timed out waiting for Oracle. Check: docker logs ${CONTAINER_NAME}"
    exit 1
  fi
  
  printf "."
  sleep 3
done

echo ""
echo "Loading schema and seed data..."

# Copy schema into container and execute
docker cp "$(dirname "$0")/schema.sql" ${CONTAINER_NAME}:/tmp/schema.sql

docker exec ${CONTAINER_NAME} sh -c '
  echo "ALTER SESSION SET CURRENT_SCHEMA = GAUTAM;" > /tmp/run.sql
  cat /tmp/schema.sql >> /tmp/run.sql
  sqlplus -s gautam/'"${ORACLE_PWD}"'@localhost:1521/XEPDB1 @/tmp/run.sql
'

echo ""
echo "============================================"
echo "  ✅ Oracle XE is ready!"
echo "============================================"
echo ""
echo "  Connection details:"
echo "  Host:     localhost"
echo "  Port:     1521"
echo "  Service:  XEPDB1"
echo "  User:     gautam"
echo "  Password: gautam"
echo ""
echo "  Connect string: localhost:1521/XEPDB1"
echo ""
echo "  To stop:   docker stop ${CONTAINER_NAME}"
echo "  To start:  docker start ${CONTAINER_NAME}"
echo "  To remove: docker rm -f ${CONTAINER_NAME}"
echo ""
echo "  Now start the backend:  cd backend && node server.js"
echo "  And the frontend:       npm run dev"
echo ""
