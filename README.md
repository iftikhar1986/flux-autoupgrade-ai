# FLUX AutoUpgrade AI

See [DEPLOYMENT.md](DEPLOYMENT.md) for Ubuntu, Nginx, PostgreSQL, systemd, TLS and GitHub Actions setup. See [TRAINING.md](TRAINING.md) for the existing synthetic training workflows and limitations.

| Environment | Branch | Site | Release status |
|---|---|---|---|
| Development | develop | https://devcarup.fluxtechnologies.qa | Restricted training after host setup |
| Production | main | https://carup.fluxtechnologies.qa | Blocked pending production runtime |

The workflow is in .github/workflows/carup.yml. Keep this directory at the Git repository root.
