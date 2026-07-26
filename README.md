# Vision Text — Deployment Package

## Submission mode

This package runs as a complete React, FastAPI and MySQL application. The production inference path uses trained MVTec AD PatchCore checkpoints for `bottle`, `cable`, and `capsule`. PaDiM and FastFlow checkpoints are included as reproducibility/evaluation artifacts. The bundled deployment mode uses PatchCore because it produced the strongest consistent held-out metrics across all three categories.

Before building, extract the separately supplied trained-model archive so that `backend/models/deployment_models/patchcore/{bottle,cable,capsule}.ckpt` exists. Never download model checkpoints from an untrusted source.

## Run locally with Docker

1. Copy `.env.example` to `.env` and replace every `replace-me` value.
2. Run `docker compose -f docker-compose.prod.yml up -d --build`.
3. Initialise the schema and first administrator once: `docker compose -f docker-compose.prod.yml exec backend python -m scripts.bootstrap`.
4. For local use, set `DOMAIN=localhost`; open `https://localhost`, accept the local certificate warning, then sign in using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
5. Confirm `curl.exe -k https://localhost/health` returns `demo_mode:false` and `trained_models_ready:true`.

## DigitalOcean deployment

For a three-month evaluation deployment, use a Google Cloud Ubuntu 24.04 `e2-standard-2` VM (2 vCPU, 8 GB RAM) under the new-customer 90-day trial. Allow ports 22, 80 and 443 only. Install Docker and Docker Compose, copy the source and the separately supplied model archive, configure `.env` with the real domain, run the commands above, then point the domain A record to the VM. Caddy obtains and renews the HTTPS certificate automatically. Set a low budget alert and do not upgrade the trial unintentionally.

## Security notes

Never commit `.env`, model weights, uploaded images, reports or database volumes. Replace development credentials before every deployment. Public registration creates Operator accounts only. Admin access is created by `scripts/bootstrap.py`. The trained model is validated only for the selected MVTec industrial category; unrelated image types are outside its validated scope.
