# Deployment

1. Install Ubuntu 24.04 LTS and a non-root administrator account.
2. Install Docker Engine and Compose.
3. Copy `.env.example` to `.env` and replace every secret and hostname.
4. Start PostgreSQL and verify the secret values are random:

```sh
docker compose up -d postgres
docker compose run --rm server pnpm db:migrate
docker compose run --rm server pnpm db:seed
docker compose up -d server caddy coturn
```

5. Verify health:

```sh
curl https://school-host/healthz
curl https://school-host/readyz
```

## LAN HTTPS

For a LAN-only installation, use Caddy's internal CA and install the generated
root on each device as a trusted school certificate. Configure router DNS or
dnsmasq so the hostname resolves to the server's private IP.

For a domain certificate, configure Caddy to use a DNS challenge and do not
open public ports merely to obtain certificates.
