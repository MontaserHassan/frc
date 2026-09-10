# Frontend deploy template

Copy this folder's contents into the root of the frontend repo (React or Angular)
once it exists:

```
frontend-repo/
├── Dockerfile
├── nginx.conf
├── .dockerignore
└── .github/workflows/deploy.yml
```

Then:

1. In `Dockerfile`'s runtime stage, keep the `COPY` line matching this project
   (React or Angular) and comment out the other one — the Angular line also needs
   `<project-name>` swapped for the name in `angular.json`.
2. In the frontend repo's GitHub settings, add the same 4 secrets used by the backend
   repo (`DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PORT`), pointing at the
   same server — see the backend's `DEPLOY.md`.
3. Also set Settings → Actions → General → Workflow permissions → **Read and write
   permissions**, same as the backend repo.
4. Push to `main`. The workflow builds the image, pushes it to
   `ghcr.io/<owner>/frc-web`, then SSHes into the server and restarts just the `web`
   service defined in the backend repo's `docker-compose.prod.yml` (already cloned to
   `/srv/frc` there).

The backend's host nginx ([deploy/nginx/frc.conf](../nginx/frc.conf)) already proxies
`/api/*` and `/api-docs` to the backend container and everything else to this
frontend container on `127.0.0.1:3000` — no nginx changes needed once this is wired up.
