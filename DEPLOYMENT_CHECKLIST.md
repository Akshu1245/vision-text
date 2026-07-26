# Deployment checklist

- [ ] Copy `.env.example` to `.env` and replace every placeholder.
- [ ] Set a long random `JWT_SECRET` and strong MySQL/admin passwords.
- [ ] Point the DNS A record to the server IP.
- [ ] Run `docker compose -f docker-compose.prod.yml up -d --build`.
- [ ] Run `docker compose -f docker-compose.prod.yml exec backend python scripts/bootstrap.py` once.
- [ ] Check `curl http://127.0.0.1/health` from the server.
- [ ] Configure HTTPS before public access.
- [ ] Confirm that an Operator cannot access `/api/v1/admin/*` or another user's detection.
- [ ] Set `DEMO_MODE=false` only after adding a trained and evaluated model.
