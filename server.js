const http = require("node:http");
const { createHash } = require("node:crypto");
const { performance } = require("node:perf_hooks");

const HASHES = Number.parseInt(process.env.HASHES_PER_REQUEST || "450000", 10);
const PORT = Number.parseInt(process.env.PORT || "10000", 10);
const PAGE = `<!doctype html>
<html lang="uk">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Render: один SHA-256 тест</title>
<style>
  body { font: 16px system-ui, sans-serif; max-width: 700px; margin: 40px auto; padding: 0 16px; }
  button { font: inherit; padding: 10px 16px; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #f3f4f6; padding: 16px; }
</style>
<h1>Тест одного серверного запиту</h1>
<p>Один POST-запит обчислює 450&nbsp;000 SHA-256 хешів на сервері Render.</p>
<button id="run">Запустити один запит</button>
<pre id="result">Готово</pre>
<script>
document.querySelector("#run").addEventListener("click", async () => {
  const output = document.querySelector("#result");
  const start = performance.now();
  output.textContent = "Обчислюю…";
  try {
    const response = await fetch("/run", { method: "POST" });
    const text = await response.text();
    if (!response.ok) {
      output.textContent = JSON.stringify({ ok: false, status: response.status, error: text.slice(0, 400) }, null, 2);
      return;
    }
    const data = JSON.parse(text);
    output.textContent = JSON.stringify({ ok: true, ...data, clientWallMs: Math.round(performance.now() - start) }, null, 2);
  } catch (error) {
    output.textContent = JSON.stringify({ ok: false, error: String(error) }, null, 2);
  }
});
</script>
</html>`;

const server = http.createServer((request, response) => {
  if (request.method === "GET" && request.url === "/") {
    response.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    response.end(PAGE);
    return;
  }

  if (request.method === "GET" && request.url === "/health") {
    response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ ok: true, hashesPerRequest: HASHES }));
    return;
  }

  if (request.method === "POST" && request.url === "/run") {
    const wallStart = performance.now();
    const cpuStart = process.cpuUsage();
    let digest;
    for (let i = 0; i < HASHES; i += 1) {
      digest = createHash("sha256").update("render-benchmark").digest("hex");
    }
    const wallMs = performance.now() - wallStart;
    const cpu = process.cpuUsage(cpuStart);
    const cpuMs = (cpu.user + cpu.system) / 1000;
    response.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
    response.end(JSON.stringify({
      hashes: HASHES,
      wallMs: Number(wallMs.toFixed(2)),
      cpuMs: Number(cpuMs.toFixed(2)),
      hashesPerSecond: Math.round(HASHES / (wallMs / 1000)),
      lastDigest: digest
    }));
    return;
  }

  response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  response.end("Not found");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Render SHA-256 test listening on 0.0.0.0:${PORT}; hashes per request: ${HASHES}`);
});
