#!/usr/bin/env bash
# Run locally as root on Ubuntu after obtaining the certificates.
set -euo pipefail
envname=${1:?development or production}
[[ $EUID == 0 ]]
cd "$(dirname "$0")"
source ./render.sh "$envname"
account=carup-$envname
install -D -m 755 activate.sh /usr/local/lib/carup/activate.sh
base=/srv/$account
cert=/etc/letsencrypt/live/$domain
test -s "$cert/fullchain.pem"
test -s "$cert/privkey.pem"
if [[ $envname == development ]]; then test -s /etc/nginx/carup.htpasswd; fi
id "$account" >/dev/null 2>&1 || useradd --system --create-home --shell /bin/bash "$account"
install -d -o "$account" -g "$account" -m 750 "$base" "$base/releases"
install -d -m 700 /etc/carup
if [[ ! -e /etc/carup/$envname.env ]]; then
  install -m 600 /dev/null /etc/carup/$envname.env
  echo 'DATABASE_URL=' > /etc/carup/$envname.env
fi
for kind in web api worker; do
  dir=backend
  config="EnvironmentFile=/etc/carup/$envname.env"
  mode=production
  case $kind in
    web) dir=frontend; config=''; cmd="node_modules/next/dist/bin/next start -H 127.0.0.1 -p $web";;
    api) cmd=production.js
      if [[ $envname == development ]]; then cmd='server.js --training'; mode=development; fi;;
    worker) cmd=production-worker.js
      if [[ $envname == development ]]; then cmd=worker.js; mode=development; fi;;
  esac
  cat > /etc/systemd/system/$account-$kind.service <<UNIT
[Unit]
Description=CarUp $envname $kind
After=network-online.target postgresql.service
Wants=network-online.target
ConditionPathExists=$base/current/$dir
[Service]
User=$account
WorkingDirectory=$base/current/$dir
Environment=PORT=$api NODE_ENV=$mode CARUP_ENV=$envname FLUX_EXTERNAL_WORKER=1 NEXT_TELEMETRY_DISABLED=1
$config
ExecStart=/usr/bin/node $cmd
Restart=on-failure
RestartSec=5
StateDirectory=$account
StateDirectoryMode=0700
UMask=0077
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
[Install]
WantedBy=multi-user.target
UNIT
done
systemctl daemon-reload
systemctl enable "$account-web" "$account-api" "$account-worker"
echo "$account ALL=(root) NOPASSWD: /usr/bin/systemctl restart $account-api $account-web $account-worker, /usr/bin/systemctl stop $account-api $account-web $account-worker" > /etc/sudoers.d/$account
chmod 440 /etc/sudoers.d/$account
visudo -cf /etc/sudoers.d/$account
bash render.sh "$envname" > /etc/nginx/sites-available/$account
ln -sfn /etc/nginx/sites-available/$account /etc/nginx/sites-enabled/$account
nginx -t
systemctl reload nginx
