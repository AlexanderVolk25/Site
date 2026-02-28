#!/usr/bin/env bash
# =================================================================
# deploy-myarena.sh — Build Next.js static export and upload to
# MyArena shared hosting (goldmine.myarena.site, LSAPI/LiteSpeed)
#
# USAGE:
#   ./infra/myarena/deploy-myarena.sh
#
# PREREQUISITES:
#   - Node.js 18+ and pnpm 8+ installed locally
#   - FTP credentials from MyArena control panel
#   - NestJS API already running on a VPS (see SETUP.md §13.3)
#   - .env file filled in (copy from .env.example and edit)
# =================================================================

set -e

# ── 1. Load environment ─────────────────────────────────────────
if [ ! -f ".env" ]; then
  echo "❌  .env file not found. Run: cp .env.example .env  and fill it in."
  exit 1
fi

# shellcheck disable=SC2046
export $(grep -v '^#' .env | grep -v '^\s*$' | xargs)

# ── 2. Validate required variables ──────────────────────────────
: "${NEXT_PUBLIC_API_URL:?Set NEXT_PUBLIC_API_URL in .env (URL of your NestJS API on VPS)}"
: "${FTP_HOST:?Set FTP_HOST in .env (e.g. 46.174.50.8)}"
: "${FTP_USER:?Set FTP_USER in .env (FTP username from MyArena panel)}"
: "${FTP_PASS:?Set FTP_PASS in .env (FTP password from MyArena panel)}"
FTP_REMOTE_DIR="${FTP_REMOTE_DIR:-www/goldmine.myarena.site}"

echo "=================================================="
echo "  MyArena Static Deploy"
echo "  API : ${NEXT_PUBLIC_API_URL}"
echo "  FTP : ${FTP_USER}@${FTP_HOST}:${FTP_REMOTE_DIR}"
echo "=================================================="

# ── 3. Install dependencies ──────────────────────────────────────
echo ""
echo "📦  Installing dependencies..."
pnpm install --frozen-lockfile

# ── 4. Build Next.js static export ──────────────────────────────
echo ""
echo "🔨  Building static export (output: export)..."

# Set all required build-time env vars
export NEXT_OUTPUT=export
export NEXT_PUBLIC_WEB_URL="https://goldmine.myarena.site"

pnpm --filter web build

echo ""
echo "✅  Build complete. Static files are in apps/web/out/"
echo "    Total size: $(du -sh apps/web/out | cut -f1)"

# ── 5. Upload to MyArena via FTP ─────────────────────────────────
echo ""
echo "📤  Uploading to FTP ${FTP_HOST}..."

# Requires lftp (sudo apt install lftp / brew install lftp)
if ! command -v lftp &> /dev/null; then
  echo ""
  echo "⚠️  lftp not found. Install it with:"
  echo "      sudo apt install lftp   (Debian/Ubuntu)"
  echo "      brew install lftp       (macOS)"
  echo ""
  echo "    Or upload apps/web/out/ manually via FileZilla:"
  echo "    Host: ${FTP_HOST}"
  echo "    User: ${FTP_USER}"
  echo "    Remote dir: /${FTP_REMOTE_DIR}"
  exit 0
fi

# Write credentials to a temporary netrc-style file so they are never
# visible in process listings or shell history.
NETRC_TMP=$(mktemp)
chmod 600 "${NETRC_TMP}"
cat > "${NETRC_TMP}" <<NETRC
machine ${FTP_HOST}
login ${FTP_USER}
password ${FTP_PASS}
NETRC

cleanup() { rm -f "${NETRC_TMP}"; }
trap cleanup EXIT

# Try FTPS first; if the server rejects TLS, fall back to plain FTP.
# Set FTP_SSL=yes in .env to force TLS and refuse plain-text fallback.
SSL_OPTS="set ftp:ssl-allow yes"
if [ "${FTP_SSL:-no}" = "yes" ]; then
  SSL_OPTS="set ftp:ssl-allow yes; set ftp:ssl-force yes"
fi

lftp -f - <<EOF
set net:timeout 30
set net:max-retries 3
${SSL_OPTS}
open -u "${FTP_USER}" "${FTP_HOST}" --netrc-file "${NETRC_TMP}"
mirror -R --delete --verbose apps/web/out/ /${FTP_REMOTE_DIR}/
bye
EOF

echo ""
echo "🎉  Deploy complete!"
echo "    Site: https://goldmine.myarena.site"
