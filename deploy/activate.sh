#!/usr/bin/env bash
set -euo pipefail
envname=$1
case $envname in
 development) web=3100; api=4100;;
 production) web=3200; api=4200;;
 *) exit 64;;
esac
account=carup-$envname
[[ $(id -un) == "$account" ]]
cd /srv/$account
exec 9>.lock
flock -n 9
release=$(mktemp -d "$PWD/releases/release.XXXXXXXX")
tar -xzf - -C "$release"
if [[ $envname == production ]]; then
  test -s "$release/backend/production.js" && test -s "$release/backend/production-worker.js" || {
    echo 'Training build rejected. Production API and worker required.' >&2
    exit 1
  }
fi
services=("$account-api" "$account-web" "$account-worker")
switch_to() {
  ln -sfn "$1" current.next
  mv -Tf current.next current
}
previous=$(readlink -f current || true)
[[ -L current ]] || previous=''
switch_to "$release"
if sudo -n /usr/bin/systemctl restart "${services[@]}"; then
  for i in {1..30}; do
    if curl -fsS --max-time 3 "http://127.0.0.1:$api/healthz" >/dev/null &&
       curl -fsS --max-time 3 "http://127.0.0.1:$web/staff-sign-in" >/dev/null &&
       systemctl is-active --quiet "$account-worker"; then
      echo "Activated $release"
      exit 0
    fi
    sleep 2
  done
fi
if [[ -n $previous ]]; then
  switch_to "$previous"
  sudo -n /usr/bin/systemctl restart "${services[@]}"
else
  sudo -n /usr/bin/systemctl stop "${services[@]}"
  unlink current
fi
exit 1
