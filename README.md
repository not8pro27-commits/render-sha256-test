# Render SHA-256 single-request test

This small Node.js web service runs one benchmark request at a time. The page itself is static; `POST /run` performs the SHA-256 work on the Render server.

## Deploy settings

- Service type: Web Service
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Plan: Free

Render deploys web services from a Git repository or a prebuilt Docker image. Put this folder in a Git repository, then connect that repository in the Render dashboard.

## Check locally

```powershell
npm start
```

Open `http://localhost:10000`. The default workload is 450,000 SHA-256 operations per request. Set `HASHES_PER_REQUEST` to change it.

The `/run` endpoint accepts POST only to avoid triggering the CPU benchmark when a link is previewed or crawled.
