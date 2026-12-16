#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  development)
    domain=devcarup.fluxtechnologies.qa
    web=3100
    api=4100
    auth='auth_basic "CarUp development"; auth_basic_user_file /etc/nginx/carup.htpasswd;'
    ;;
  production)
    domain=carup.fluxtechnologies.qa
    web=3200
    api=4200
    auth=''
    ;;
  *) exit 64;;
esac
if [[ ${BASH_SOURCE[0]} == "$0" ]]; then
  sed -e "s|@DOMAIN@|$domain|g" -e "s|@WEB@|$web|g" -e "s|@API@|$api|g" -e "s|@AUTH@|$auth|g" "$(dirname "$0")/nginx.conf"
fi
