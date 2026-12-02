const http = require("node:http");
const { randomBytes, timingSafeEqual } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

try {
  const envFile = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
  envFile.split(/\r?\n/).forEach(line => {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  });
} catch { /* variáveis também podem ser definidas pelo serviço de hospedagem */ }

const PORT = Number(process.env.PORT || 3333);
const PROJECT_ID = process.env.SANITY_PROJECT_ID || "nz1ne818";
const DATASET = process.env.SANITY_DATASET || "production1";
const API_VERSION = "2025-02-19";
const SITE_ORIGIN = process.env.SITE_ORIGIN || "https://henrique4575.github.io";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const SANITY_WRITE_TOKEN = process.env.SANITY_WRITE_TOKEN || "";
const sessions = new Map();
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && origin !== SITE_ORIGIN && origin !== "http://localhost:5500" && origin !== "http://127.0.0.1:5500") {
    return send(res, 403, { error: "Origem não autorizada." });
  }
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  }
  if (req.method === "OPTIONS") return send(res, 204);

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname === "/health" && req.method === "GET") return send(res, 200, { ok: true });
  if (url.pathname === "/api/login" && req.method === "POST") {
    try { return await login(req, res); }
    catch (error) { return send(res, error.status || 400, { error: error.message || "Falha no login." }); }
  }
  if (url.pathname === "/api/logout" && req.method === "POST") {
    const token = bearer(req);
    if (token) sessions.delete(token);
    return send(res, 200, { ok: true });
  }

  const productPath = url.pathname.match(/^\/api\/products(?:\/([a-zA-Z0-9_-]+))?$/);
  if (productPath) {
    if (!authorized(req)) return send(res, 401, { error: "Entre como administrador para continuar." });
    if (!SANITY_WRITE_TOKEN) return send(res, 503, { error: "A API ainda não recebeu o token privado do Sanity." });
    try {
      if (req.method === "POST" && !productPath[1]) return await createProduct(req, res);
      if (req.method === "PATCH" && productPath[1]) return await updateProduct(productPath[1], req, res);
      if (req.method === "DELETE" && productPath[1]) return await deleteProduct(productPath[1], res);
      return send(res, 405, { error: "Método não permitido." });
    } catch (error) {
      return send(res, error.status || 500, { error: error.message || "Erro ao comunicar com o Sanity." });
    }
  }
  return send(res, 404, { error: "Rota não encontrada." });
});

function send(res, status, value) {
  res.statusCode = status;
  if (status === 204) return res.end();
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(value));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1024 * 1024) reject(Object.assign(new Error("A solicitação é muito grande."), { status: 413 }));
    });
    req.on("end", () => {
      try { resolve(JSON.parse(body || "{}")); }
      catch { reject(Object.assign(new Error("Dados inválidos."), { status: 400 })); }
    });
    req.on("error", reject);
  });
}

function equalSecret(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

async function login(req, res) {
  if (!ADMIN_PASSWORD) return send(res, 503, { error: "Configure a senha ADMIN_PASSWORD no servidor." });
  const body = await readJson(req);
  if (!equalSecret(body.password, ADMIN_PASSWORD)) return send(res, 401, { error: "Senha de administrador incorreta." });
  const token = randomBytes(32).toString("hex");
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  return send(res, 200, { token, expiresIn: SESSION_TTL_MS });
}

function bearer(req) {
  const match = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || "");
  return match && match[1];
}

function authorized(req) {
  const token = bearer(req);
  const expiresAt = token && sessions.get(token);
  if (!expiresAt) return false;
  if (expiresAt < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

async function sanityMutation(mutations) {
  const response = await fetch(`https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/mutate/${encodeURIComponent(DATASET)}?returnIds=true`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SANITY_WRITE_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ mutations })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = result.error || result.message || "O Sanity recusou a alteração.";
    throw Object.assign(new Error(typeof detail === "string" ? detail : "Confira o token e as permissões do Sanity."), { status: response.status >= 500 ? 502 : 400 });
  }
  return result;
}

function productFrom(body, id) {
  const nome = String(body.nome || "").trim();
  const preco = Number(body.preco);
  const unidade = String(body.unidade || "Matriz").trim();
  const imagemUrl = String(body.imagemUrl || "").trim();
  const descricao = String(body.descricao || "").trim();
  if (!nome) throw Object.assign(new Error("Informe o nome do produto."), { status: 400 });
  if (!Number.isFinite(preco) || preco < 0) throw Object.assign(new Error("Informe um preço válido."), { status: 400 });
  if (imagemUrl && !/^https:\/\//i.test(imagemUrl)) throw Object.assign(new Error("A imagem precisa usar um endereço HTTPS."), { status: 400 });
  return { _id: id, _type: "produto", nome, preco, unidade, descricao, imagemUrl, ativo: body.ativo !== false };
}

async function createProduct(req, res) {
  const body = await readJson(req);
  const id = `produto-${randomBytes(10).toString("hex")}`;
  const result = await sanityMutation([{ create: productFrom(body, id) }]);
  return send(res, 201, { id, result });
}

async function updateProduct(id, req, res) {
  const body = await readJson(req);
  const product = productFrom(body, id);
  delete product._id;
  delete product._type;
  const result = await sanityMutation([{ patch: { id, set: product } }]);
  return send(res, 200, { id, result });
}

async function deleteProduct(id, res) {
  const result = await sanityMutation([{ delete: { id } }]);
  return send(res, 200, { id, result });
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`API Dolce Delícia ativa na porta ${PORT}`);
  if (!ADMIN_PASSWORD || !SANITY_WRITE_TOKEN) console.warn("Configure ADMIN_PASSWORD e SANITY_WRITE_TOKEN no ambiente do servidor.");
});
