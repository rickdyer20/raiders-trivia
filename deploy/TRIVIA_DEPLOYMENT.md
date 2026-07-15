# Trivia Deployment On AWS (EC2 + Nginx)

This app is configured for deployment at:

- <https://www.apexsports-llc.com/trivia/>

## 1) Deploy directly to AWS EC2

From the repo root (PowerShell):

```powershell
.\deploy\deploy_trivia_aws.ps1 -EC2Host ubuntu@apexsports-llc.com -KeyPath C:\Users\rickd\.ssh\apex-sports-key.pem
```

This script will:

- build the client for /trivia/
- upload frontend + backend to EC2
- install backend dependencies
- install/reload systemd service
- upload an Nginx snippet for /trivia routing

## 2) Optional local bundle only

From the repo root:

```powershell
.\deploy\deploy_trivia_bundle.ps1
```

This creates:

- .deploy/trivia-release/web (frontend files)
- .deploy/trivia-release/api (backend files)

## 3) Copy files to your server (manual path)

Suggested targets:

- Web files -> /var/www/apexsports/trivia/
- API files -> /opt/apexsports-trivia/

## 4) Start backend on server

From /opt/apexsports-trivia:

```bash
npm install --omit=dev
node src/index.js
```

Use your usual process manager (for example PM2 or systemd) for persistence.

## 5) Configure Nginx

Use deploy/nginx_trivia.conf as a snippet inside your existing apexsports server block.

Important paths:

- /trivia/ -> static frontend files
- /trivia/api/ -> Node API on 127.0.0.1:3001/api/
- /trivia/socket.io/ -> Node Socket.IO on 127.0.0.1:3001/socket.io/

After changes:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

On server, after running deploy_trivia_aws.ps1, snippet is at:

- /etc/nginx/snippets/trivia-path.conf

## 6) Runtime notes

- Client build uses Vite base path /trivia/.
- Client API target is /trivia/api via VITE_API_URL=/trivia.
- Client socket path is /trivia/socket.io.

These are set automatically by deploy/deploy_trivia_bundle.ps1.

## Domain note

Use <https://www.apexsports-llc.com> as the canonical host for deploy commands and verification.
