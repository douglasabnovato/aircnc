/* Servidor de demonstração local: mesma API e tempo real, com dados em memória e sem MongoDB (some ao parar). Abre com quatro espaços de exemplo, com ilustrações próprias de backend/demo */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { loadConfig } = require("./config");
const { createApp } = require("./app");
const { createMemoryRepos } = require("./repositories/memory");
const { attachRealtime } = require("./realtime");

const EXEMPLOS = [
  { arquivo: "sala-de-reuniao.png", company: "Aurora Exemplo", price: 0, techs: ["ReactJS", "Node.js"] },
  { arquivo: "mesa-compartilhada.png", company: "Mesa Aberta Exemplo", price: 45, techs: ["ReactJS", "Python"] },
  { arquivo: "estudio.png", company: "Estúdio Norte Exemplo", price: 79.9, techs: ["React Native", "Node.js"] },
  { arquivo: "varanda.png", company: "Varanda Exemplo", price: 30, techs: ["React Native", "Python"] },
];
const EMPRESA = "empresa@demo.test";

/* Cadastra os espaços de exemplo. A empresa nasce sem senha: a do primeiro acesso passa a valer */
async function semear(repos, uploadDir) {
  const dona = await repos.users.create(EMPRESA, null);
  for (const { arquivo, ...spot } of EXEMPLOS) {
    const thumbnail = `exemplo-${arquivo}`;
    await fs.promises.copyFile(path.join(__dirname, "..", "demo", arquivo), path.join(uploadDir, thumbnail));
    await repos.spots.create({ ...spot, thumbnail, user: dona._id });
  }
}

/* Sobe a API em memória; as imagens vão para uma pasta temporária, fora do repositório */
function startDemo(env = process.env) {
  if (env.NODE_ENV === "production") throw new Error("O modo demonstração não roda em produção.");
  const uploadDir = env.UPLOAD_DIR ? path.resolve(env.UPLOAD_DIR) : fs.mkdtempSync(path.join(os.tmpdir(), "aircnc-demo-"));
  const config = { ...loadConfig(env), uploadDir };
  let realtime = { notify: () => undefined };
  const repos = createMemoryRepos();
  const app = createApp({ repos, config, notify: (...a) => realtime.notify(...a) });
  const server = http.createServer(app);
  realtime = attachRealtime(server, config);
  semear(repos, uploadDir)
    .catch((err) => console.error(`Espaços de exemplo não carregados: ${err.message}`))
    .finally(() => server.listen(config.port, () => console.log(`API de demonstração (em memória) em http://localhost:${config.port}. Para ver os exemplos, entre como ${EMPRESA} com a senha que quiser`)));
  return server;
}

if (require.main === module) startDemo();

module.exports = { startDemo, semear, EMPRESA, EXEMPLOS };
/* Fim de demo.js */
