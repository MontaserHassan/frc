# Deployment

Pipeline: push to `main` → GitHub Actions builds the app and runs tests → builds a
Docker image and pushes it to GHCR (`ghcr.io/montaserhassan/frc`) → SSHes into the
server and pulls/restarts it via `docker-compose.prod.yml`. nginx runs on the host
and reverse-proxies to the app container.

Workflow: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

## One-time server setup

Assumes a fresh Ubuntu/Debian VPS with a domain already pointed at its IP.

1. **Docker**
   ```bash
   curl -fsSL https://get.docker.com | sh
   ```

2. **Clone the repo** to the path the workflow deploys from:
   ```bash
   git clone https://github.com/MontaserHassan/frc.git /srv/frc
   cd /srv/frc
   cp .env.example .env
   # fill in .env with real production secrets (DB_URI, JWT_SECRET, STRIPE_SECRET_KEY, etc.)
   # set PROD=1 and DOMAIN=https://frc.eg
   ```
   If the repo is private, either clone over SSH with a deploy key, or switch the
   remote to an HTTPS URL containing a read-only PAT so `git pull` works unattended.

3. **First app start** (also validates `.env` before nginx is wired up):
   ```bash
   docker compose -f docker-compose.prod.yml up -d
   curl http://127.0.0.1:7777/api/v1   # sanity check
   ```

4. **nginx + TLS** (config already targets `frc.eg`)
   ```bash
   apt install -y nginx certbot python3-certbot-nginx
   mkdir -p /var/www/certbot
   cp deploy/nginx/frc.conf /etc/nginx/sites-available/frc.conf
   ln -s /etc/nginx/sites-available/frc.conf /etc/nginx/sites-enabled/frc.conf
   nginx -t && systemctl reload nginx
   certbot --nginx -d frc.eg   # obtains the cert and rewrites the ssl_* lines
   ```
   Certbot installs its own renewal timer (`systemctl status certbot.timer`). Make sure
   `frc.eg`'s DNS A/AAAA record already points at this server's IP before running certbot,
   or the domain-ownership check will fail.

## Frontend (React/Angular)

[deploy/nginx/frc.conf](deploy/nginx/frc.conf) splits traffic on one domain:
`frc.eg/api/*` and `frc.eg/api-docs` proxy to this backend container; everything else
proxies to a `web` container (`127.0.0.1:3000`) added in `docker-compose.prod.yml` —
a containerized build of the React/Angular app, served by its own nginx with SPA
fallback (`try_files ... /index.html`).

This backend repo doesn't contain the frontend's source. [deploy/frontend-template/](deploy/frontend-template/)
has the Dockerfile, its nginx config, and a matching GitHub Actions workflow to copy
into that repo once it exists — its pipeline builds the image, pushes it to
`ghcr.io/montaserhassan/frc-web`, then restarts just the `web` service here via SSH,
the same way this repo's own pipeline handles `app`. See that folder's README for the
exact steps. Point the frontend's API calls at `https://frc.eg/api/v1` (or same-origin
`/api/v1`, since nginx now serves both from one domain).

## GitHub repo secrets

Settings → Secrets and variables → Actions:

| Secret          | Value                                              |
|-----------------|-----------------------------------------------------|
| `DEPLOY_HOST`   | server IP or hostname                              |
| `DEPLOY_USER`   | SSH user (e.g. a non-root deploy user with access to `/srv/frc` and Docker) |
| `DEPLOY_SSH_KEY`| private key matching a public key in that user's `~/.ssh/authorized_keys` |
| `DEPLOY_PORT`   | SSH port, only needed if not `22`                  |

No registry secret is needed — the workflow reuses the run's own `GITHUB_TOKEN` to
push to GHCR and, over SSH, to log the server in and pull.

If you generated a dedicated deploy key (e.g. `ssh-keygen -t ed25519 -f ~/.ssh/frc_deploy_key`),
copy its **public** half to the server with `ssh-copy-id -i ~/.ssh/frc_deploy_key.pub <user>@<host>`,
then paste the contents of the **private** key file into `DEPLOY_SSH_KEY`. Never commit either
half of the key pair to the repo — keep it in `~/.ssh/` on your own machine.

## Subsequent deploys

Just push to `main`. To roll back, re-run a previous successful workflow run (redeploys
that commit's image), or on the server: `docker compose -f docker-compose.prod.yml pull app@<sha>`
using a tag from a prior run, then `up -d`.
