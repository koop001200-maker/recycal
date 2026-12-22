#!/usr/bin/env bash
# يختبر المخطط والصلاحيات على Postgres مؤقت، مع محاكاة بسيطة لجداول auth وstorage في Supabase.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | tail -1); [ -n "$BIN" ] && export PATH="$BIN:$PATH"
D=$(mktemp -d); PORT=${TEST_DB_PORT:-55439}
run() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "PATH=$PATH; $*"; else bash -c "$*"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$D"
cleanup() { run "pg_ctl -D $D/d -m immediate stop" >/dev/null 2>&1 || true; rm -rf "$D"; }
[ "${KEEP_DB:-}" = 1 ] || trap cleanup EXIT
run "initdb -D $D/d -U postgres --auth=trust -E UTF8 >/dev/null"
run "pg_ctl -D $D/d -w -o '-p $PORT -k $D -c listen_addresses=127.0.0.1' -l $D/log start >/dev/null"
P="psql -h 127.0.0.1 -p $PORT -U postgres -v ON_ERROR_STOP=1 -q"
$P -f tests/db/shim.sql
for f in supabase/migrations/*.sql; do $P -f "$f"; done
$P -f supabase/seed.sql; $P -f supabase/seed.sql
$P -f tests/db/rls.sql
echo "DB OK"
