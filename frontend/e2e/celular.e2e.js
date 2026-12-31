/* Celular de 375 px, com toque: cadastro de spot e painel com pedido pendente, sem rolagem lateral (#118).
   Os e-mails são compridos de propósito: sem quebra de linha, eles alargam o painel */
import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

const API = "http://localhost:3333";
const PNG = readFileSync(new URL("../public/favicon.png", import.meta.url));
const SENHA = "senha-demo-123";

/* axe sem violações (WCAG 2.1 A e AA) e página da largura da tela */
async function confereTela(page, tela) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), `axe em ${tela}`).toEqual([]);
  const largura = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(largura, `largura da página em ${tela}`).toEqual([375, 375]);
}

/* O dev entra e pede reserva no spot da tecnologia informada, como o app móvel faz */
async function pedeReserva(request, email, tech, dias) {
  const sessao = await request.post(`${API}/sessions`, { data: { email, password: SENHA } });
  expect(sessao.ok()).toBeTruthy();
  const { token } = await sessao.json();
  const [spot] = await (await request.get(`${API}/spots?tech=${tech}`)).json();
  const date = new Date(Date.now() + dias * 86_400_000).toISOString().slice(0, 10);
  const pedido = await request.post(`${API}/spots/${spot._id}/bookings`, { data: { date }, headers: { Authorization: `Bearer ${token}` } });
  expect(pedido.status()).toBe(201);
}

test("empresa cadastra spot e responde aos pedidos pelo toque", async ({ page, request }) => {
  /* Identificador por execução: a repetição do CI não encontra os dados da tentativa anterior */
  const run = Date.now().toString(36);
  const empresa = `recrutamento.e.selecao.de.programadores-${run}@demo.test`;
  const dev = (n) => `pessoa.desenvolvedora.com.nome.comprido.${n}-${run}@demo.test`;
  const tech = `Celular${run}`;

  await page.goto("/");
  await page.getByLabel(/E-MAIL/).fill(empresa);
  await page.getByLabel(/SENHA/).fill(SENHA);
  await page.getByRole("button", { name: "Entrar" }).tap();
  await expect(page.getByText(/ainda não cadastrou spots/)).toBeVisible();

  await page.getByRole("link", { name: "Cadastrar novo spot" }).tap();
  await page.locator("#thumbnail").setInputFiles({ name: "spot.png", mimeType: "image/png", buffer: PNG });
  await page.getByLabel(/EMPRESA/).fill("Empresa no Celular");
  await page.getByLabel(/TECNOLOGIAS/).fill(`${tech}, React`);
  await page.getByLabel(/VALOR DA DIÁRIA/).fill("79,90");
  await confereTela(page, "cadastro");
  await page.getByRole("button", { name: "Cadastrar" }).tap();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator(".spot-list li").filter({ hasText: "Empresa no Celular" })).toBeVisible();

  await pedeReserva(request, dev(1), tech, 7);
  await pedeReserva(request, dev(2), tech, 8);
  /* Recarrega: os pedidos pendentes vêm da API; o tempo real já é testado em fluxo.e2e.js */
  await page.reload();
  const pedidos = page.locator(".notifications li");
  await expect(pedidos).toHaveCount(2);
  await confereTela(page, "painel com pedidos");

  for (const [n, botao, aviso] of [[1, "ACEITAR", "Reserva aprovada."], [2, "REJEITAR", "Reserva rejeitada."]]) {
    const pedido = pedidos.filter({ hasText: dev(n) });
    for (const nome of ["ACEITAR", "REJEITAR"]) {
      const alvo = pedido.getByRole("button", { name: nome });
      await alvo.scrollIntoViewIfNeeded();
      await expect(alvo).toBeInViewport({ ratio: 1 });
    }
    await pedido.getByRole("button", { name: botao }).tap();
    if (botao === "REJEITAR") await pedido.getByRole("button", { name: "CONFIRMAR REJEIÇÃO" }).tap();
    await expect(page.getByRole("status").filter({ hasText: aviso })).toBeAttached();
    await expect(pedido).toHaveCount(0);
  }
});

test("demonstração sem conta: abre pelo toque, sem falar com a API", async ({ page }) => {
  const chamadas = [];
  page.on("request", (r) => { if (r.url().startsWith(API)) chamadas.push(r.url()); });
  await page.goto("/");
  await confereTela(page, "entrada");
  await page.getByRole("link", { name: "Ver uma demonstração" }).tap();
  await expect(page.locator(".notifications li")).toHaveCount(2);
  await confereTela(page, "demonstração");
  await page.getByRole("button", { name: "ACEITAR" }).first().tap();
  await expect(page.getByRole("status").filter({ hasText: "Reserva aprovada." })).toBeAttached();
  await expect(page.locator(".approved li")).toHaveCount(2);
  expect(chamadas).toEqual([]);
});
/* Fim de celular.e2e.js */
