/* Demonstração: abre com quatro espaços de exemplo, com imagem própria, e a empresa define a senha no primeiro acesso */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const request = require("supertest");
const { createApp } = require("../src/app");
const { loadConfig } = require("../src/config");
const { createMemoryRepos } = require("../src/repositories/memory");
const { semear, EMPRESA, EXEMPLOS } = require("../src/demo");

test("a demonstração lista os espaços de exemplo, serve as imagens e deixa a empresa entrar", async (t) => {
  const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), "aircnc-demo-teste-"));
  t.after(() => fs.rmSync(uploadDir, { recursive: true, force: true }));
  const repos = createMemoryRepos();
  const app = createApp({ repos, config: { ...loadConfig({}), uploadDir }, notify: () => undefined });
  await semear(repos, uploadDir);

  const spots = await request(app).get("/spots").query({ tech: "reactjs" }).expect(200);
  assert.deepEqual(spots.body.map((s) => s.company).sort(), ["Aurora Exemplo", "Mesa Aberta Exemplo"]);
  for (const s of spots.body) {
    const img = await request(app).get(new URL(s.thumbnail_url).pathname).expect(200);
    assert.equal(img.headers["content-type"], "image/png");
  }

  const entrar = (password) => request(app).post("/sessions").send({ email: EMPRESA, password });
  const { body } = await entrar("senha-demo-123").expect(200);
  await entrar("outra-senha-123").expect(401);
  const painel = await request(app).get("/dashboard").set("Authorization", `Bearer ${body.token}`).expect(200);
  assert.equal(painel.body.length, EXEMPLOS.length);
});
/* Fim de demo.test.js */
