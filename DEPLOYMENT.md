# CarUp on Ubuntu 24.04 LTS

This repository root contains frontend, backend, deploy and .github. Keep the hidden .github folder when importing the ZIP. Use x86-64 Ubuntu with systemd and a system-wide Node.js 24 installation at /usr/bin/node. The GitHub runner builds for that platform. The original application guide is in TRAINING.md.

| Git branch | GitHub environment | HTTPS domain | Web | API |
|---|---|---|---|---|
| develop | development | devcarup.fluxtechnologies.qa | 3100 | 4100 |
| main | production | carup.fluxtechnologies.qa | 3200 | 4200 |

Both targets use an optimized Next.js build. Nginx routes /api/v1/ directly to Express. The worker has no public port. Each environment uses its own service account, configuration, database and release directory. Use separate servers when possible. Keep the loopback ports and PostgreSQL private.

**Production is blocked in this version.** Only the training server and synthetic role login exist. The pipeline and activation script reject this build on main before switching releases. Do not use the training server, seed script, development credentials or setup.sql in production. A first installation has no running production upstream and returns 503. An existing deployment is left in place on rejection. Avoid pointing an existing live site to this installation before readiness.

## 1. Prepare DNS and host

Create an A record for each hostname pointing at its target server. Allow inbound HTTP and HTTPS and restrict SSH to trusted deployment and administration sources. Install the following on each server.

```bash
sudo apt-get update
sudo apt-get install -y nginx postgresql certbot apache2-utils curl openssl sudo
/usr/bin/node --version
sudo systemctl enable --now nginx postgresql
```

With the default HTTP site serving /var/www/html on each new host, request the corresponding certificate. Run only the appropriate line per server. Keep the certificate names identical to the hostnames.

```bash
sudo certbot certonly --webroot -w /var/www/html -d devcarup.fluxtechnologies.qa
sudo certbot certonly --webroot -w /var/www/html -d carup.fluxtechnologies.qa
sudo install -d /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\nsystemctl reload nginx\n' | sudo tee /etc/letsencrypt/renewal-hooks/deploy/carup >/dev/null
sudo chmod 755 /etc/letsencrypt/renewal-hooks/deploy/carup
sudo systemctl enable --now certbot.timer
```

For development only, create the Nginx access password once. Keep this site restricted to authorized testers on a private network or VPN. Only synthetic records are permitted.

```bash
sudo htpasswd -cB /etc/nginx/carup.htpasswd tester
sudo chown root:www-data /etc/nginx/carup.htpasswd
sudo chmod 640 /etc/nginx/carup.htpasswd
```

## 2. Install the services

From a reviewed checkout run the matching command on each host. Repeat after changes to deploy scripts or Nginx configuration. Existing environment files are retained.

```bash
sudo bash deploy/install.sh development
sudo bash deploy/install.sh production
sudo certbot renew --dry-run
```

These commands create carup-development and carup-production accounts as applicable. Install a different deployment public key in each account's ~/.ssh/authorized_keys with the restrict option, owned by that account, directory mode 700 and file mode 600. SSH must allow public-key login for these accounts. The deployment account can restart or stop only its own three units via sudo.

## 3. Development database

On a fresh, dedicated development PostgreSQL cluster, run once from the repository root. Use a unique password when prompted. The schema owner runs the existing five SQL scripts in one transaction.

```bash
sudo -u postgres createuser --pwprompt flux_app
sudo -u postgres createdb carup_development
sudo install -d -m 755 /var/tmp/carup-init
sudo cp -r backend/setup.sql backend/sql /var/tmp/carup-init/
sudo chown -R postgres:postgres /var/tmp/carup-init
sudo -u postgres psql -X -d carup_development -f /var/tmp/carup-init/setup.sql
sudoedit /etc/carup/development.env
```

Set DATABASE_URL=postgresql://flux_app:URL_ENCODED_PASSWORD@127.0.0.1:5432/carup_development in that file. Keep mode 600 and root ownership. Do not set NODE_ENV, PORT, CARUP_ENV or FLUX_EXTERNAL_WORKER there. The units supply those settings. Training keys are generated on first start in /var/lib/carup-development/keys. Protect and back up that directory with the database. Distribute only individual tester keys securely. Never commit secrets.

## 4. GitHub Actions

Create development and production in Settings → Environments. Limit each to its branch in the table. Require production review and protect main. In each environment set these secrets separately.

- SSH_HOST holds the server hostname or IPv4 address on port 22.
- SSH_PRIVATE_KEY holds the matching dedicated multiline deployment key.
- SSH_KNOWN_HOSTS holds a verified OpenSSH known_hosts line for SSH_HOST. Verify the host fingerprint independently with your server administrator.

Merge the reviewed configuration into develop first. Pull requests run verification only. A push to develop deploys development. A push to main or manual run on main invokes the production gate. Set up the environments before enabling deployment. The runner installs locked dependencies, checks Nginx syntax, runs backend and origin tests and builds the web app. It sends the release over SSH. No GitHub token or environment secrets are bundled into the release.

## 5. Verification and rollback

On the development server check the following after deployment.

```bash
sudo nginx -t
sudo systemctl status carup-development-{api,web,worker}
curl -fsS http://127.0.0.1:4100/healthz
curl -fsS -u tester https://devcarup.fluxtechnologies.qa/staff-sign-in >/dev/null
sudo journalctl -u carup-development-api -n 50
```

Sign in using a synthetic role, create a test customer, retrieve it and sign out. Verify the worker processes a queued job. Check /srv/carup-development/current/REVISION against the deployed Git SHA. Failed startup checks restore the previous symlink and restart the services. On first deployment failure the services stop. Retain the previous good release and remove obsolete releases after verification. Database changes are separate from application rollback. Back up before approved schema changes.

## Production release requirements

Production needs reviewed backend/production.js and backend/production-worker.js entry points, production identity and session handling in the frontend and API, real provider configuration, approved data provisioning and migrations, and production acceptance testing. The API must bind to 127.0.0.1 on PORT 4200, expose a database readiness check at /healthz, and accept the exact HTTPS production origin. Production must exclude training access and demo data. Configure its own /etc/carup/production.env and PostgreSQL credentials only after these requirements are met. File existence checks are a safeguard against deploying this training build and do not establish production readiness. Review the production release before authorizing the environment.
