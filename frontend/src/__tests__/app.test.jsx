/* Testes do front: login, painel com pedidos pendentes e validação do cadastro */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, cleanup, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { validateSpot } from "../pages/New";
import { parsePrice } from "../lib/format";

/* Socket falso: guarda os handlers para o teste disparar eventos do servidor */
const socketHandlers = {};
vi.mock("socket.io-client", () => ({ io: () => ({ on: (ev, fn) => { socketHandlers[ev] = fn; }, disconnect: vi.fn() }) }));

let routes;
beforeEach(() => {
  cleanup();
  for (const ev of Object.keys(socketHandlers)) delete socketHandlers[ev];
  localStorage.clear();
  routes = { "GET /bookings/approved": [200, []] };
  globalThis.fetch = vi.fn(async (url, opts = {}) => {
    const key = `${opts.method || "GET"} ${new URL(url).pathname}`;
    const [status, body] = routes[key] || [404, { errors: ["Rota não encontrada."] }];
    return { ok: status < 400, status, json: async () => body };
  });
});

/* Renderiza a aplicação em uma rota */
const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe("login", () => {
  it("entra com e-mail e senha e abre o painel", async () => {
    routes["POST /sessions"] = [200, { user: { _id: "u1", email: "rh@example.com" }, token: "t1" }];
    routes["GET /dashboard"] = [200, []];
    routes["GET /bookings/pending"] = [200, []];
    renderAt("/");
    await userEvent.type(screen.getByLabelText(/E-MAIL/), "rh@example.com");
    await userEvent.type(screen.getByLabelText(/SENHA/), "senha-forte-123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText(/ainda não cadastrou spots/)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem("aircnc.session")).token).toBe("t1");
    const [, opts] = globalThis.fetch.mock.calls.find(([u]) => String(u).endsWith("/sessions"));
    expect(JSON.parse(opts.body)).toEqual({ email: "rh@example.com", password: "senha-forte-123" });
  });

  it("mostra o erro da API no formulário", async () => {
    routes["POST /sessions"] = [400, { errors: ["Informe um e-mail válido."] }];
    renderAt("/");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Informe um e-mail válido.");
  });

  it("painel sem sessão volta para o login", () => {
    renderAt("/dashboard");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeTruthy();
  });
});

describe("demonstração", () => {
  it("mostra o painel sem conta, responde aos pedidos e não chama a API", async () => {
    renderAt("/");
    await userEvent.click(screen.getByRole("link", { name: "Ver uma demonstração" }));
    expect(await screen.findByText(/as pessoas são inventadas/)).toBeTruthy();
    expect(await screen.findByText("Empresa Exemplo", { selector: ".spot-list strong" })).toBeTruthy();
    const pedido = screen.getByText("ana@example.com").closest("li");
    await userEvent.click(within(pedido).getByRole("button", { name: "ACEITAR" }));
    expect(await screen.findByText("Reserva aprovada.")).toBeTruthy();
    expect(await within(screen.getByRole("region", { name: "Próximas reservas" })).findByText(/ana@example.com/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "REJEITAR" }));
    await userEvent.click(screen.getByRole("button", { name: "CONFIRMAR REJEIÇÃO" }));
    expect(await screen.findByText("Reserva rejeitada.")).toBeTruthy();
    expect(screen.queryByText("rui@example.com")).toBeNull();
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(Object.keys(socketHandlers)).toEqual([]);
    expect(localStorage.length).toBe(0);
    await userEvent.click(screen.getByRole("link", { name: "Sair da demonstração" }));
    expect(screen.getByRole("button", { name: "Entrar" })).toBeTruthy();
  });
});

describe("painel", () => {
  beforeEach(() => localStorage.setItem("aircnc.session", JSON.stringify({ token: "t", email: "rh@example.com" })));

  it("carrega pedidos pendentes e aprova um deles", async () => {
    routes["GET /dashboard"] = [200, [{ _id: "s1", company: "Loggi", price: 79.9, techs: ["Node"], thumbnail_url: "http://x/a.jpg" }]];
    routes["GET /bookings/pending"] = [200, [{ _id: "b1", date: "2026-10-10", user: { email: "dev@example.com" }, spot: { company: "Loggi" } }]];
    routes["POST /bookings/b1/approvals"] = [200, { _id: "b1", approved: true }];
    renderAt("/dashboard");
    const pedido = (await screen.findByText("dev@example.com")).closest("li");
    expect(pedido.textContent).toContain("10/10/2026");
    expect(screen.getByText(/R\$\s?79,90\/dia/)).toBeTruthy();
    await userEvent.click(within(pedido).getByRole("button", { name: "ACEITAR" }));
    await vi.waitFor(() => expect(screen.queryByText("dev@example.com")).toBeNull());
    expect(screen.getByRole("status").textContent).toBe("Reserva aprovada.");
  });

  it("aprovação em dobro mostra o aviso da API e mantém o pedido na lista", async () => {
    routes["GET /dashboard"] = [200, []];
    routes["GET /bookings/pending"] = [200, [{ _id: "b2", date: "2026-10-10", user: { email: "outro@example.com" }, spot: { company: "Loggi" } }]];
    routes["POST /bookings/b2/approvals"] = [409, { errors: ["Já existe uma reserva aprovada para este spot nesta data."] }];
    renderAt("/dashboard");
    const pedido = (await screen.findByText("outro@example.com")).closest("li");
    await userEvent.click(within(pedido).getByRole("button", { name: "ACEITAR" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Já existe uma reserva aprovada/);
    expect(screen.getByText("outro@example.com")).toBeTruthy();
  });
});

describe("respostas no painel", () => {
  const pedido = (id, email) => ({ _id: id, date: "2026-10-10", user: { email }, spot: { company: "Loggi" } });
  beforeEach(() => {
    localStorage.setItem("aircnc.session", JSON.stringify({ token: "t", email: "rh@example.com" }));
    routes["GET /dashboard"] = [200, []];
    routes["GET /bookings/pending"] = [200, [pedido("b1", "dev@example.com")]];
  });

  it("rejeitar pede confirmação, e cancelar não envia nada", async () => {
    routes["POST /bookings/b1/rejections"] = [200, { _id: "b1", approved: false }];
    renderAt("/dashboard");
    await userEvent.click(await screen.findByRole("button", { name: "REJEITAR" }));
    expect(screen.getByText(/Rejeitar é definitivo/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "CANCELAR" }));
    expect(globalThis.fetch.mock.calls.some(([u]) => String(u).includes("rejections"))).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "REJEITAR" }));
    await userEvent.click(screen.getByRole("button", { name: "CONFIRMAR REJEIÇÃO" }));
    expect(await screen.findByText("Reserva rejeitada.")).toBeTruthy();
    expect(screen.queryByText("dev@example.com")).toBeNull();
  });

  it("reserva aprovada aparece em Próximas reservas", async () => {
    routes["GET /bookings/pending"] = [200, []];
    routes["GET /bookings/approved"] = [200, [pedido("b9", "vem@example.com")]];
    renderAt("/dashboard");
    const lista = (await screen.findByRole("heading", { name: "Próximas reservas" })).closest("section");
    expect(lista.textContent).toContain("10/10/2026 · Loggi · vem@example.com");
  });

  it("ao reconectar, busca o pedido que chegou durante a queda", async () => {
    renderAt("/dashboard");
    await screen.findByText("dev@example.com");
    routes["GET /bookings/pending"] = [200, [pedido("b1", "dev@example.com"), pedido("b2", "novo@example.com")]];
    act(() => socketHandlers.connect());
    expect(await screen.findByText("novo@example.com")).toBeTruthy();
  });

  it("sessão vencida ao responder leva ao login com a explicação", async () => {
    routes["POST /bookings/b1/approvals"] = [401, { errors: ["Sessão expirada. Entre novamente."] }];
    renderAt("/dashboard");
    await userEvent.click(await screen.findByRole("button", { name: "ACEITAR" }));
    expect(await screen.findByText(/Sua sessão venceu/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeTruthy();
  });

  it("falha ao carregar oferece nova tentativa", async () => {
    routes["GET /dashboard"] = [500, { errors: ["Erro interno. Tente novamente."] }];
    renderAt("/dashboard");
    const botao = await screen.findByRole("button", { name: "Tentar de novo" });
    routes["GET /dashboard"] = [200, []];
    await userEvent.click(botao);
    expect(await screen.findByText(/ainda não cadastrou spots/)).toBeTruthy();
  });
});

describe("tempo real com token vencido", () => {
  beforeEach(() => {
    localStorage.setItem("aircnc.session", JSON.stringify({ token: "t", email: "rh@example.com" }));
    routes["GET /dashboard"] = [200, []];
    routes["GET /bookings/pending"] = [200, []];
  });

  it("volta ao login quando o servidor avisa que a sessão venceu", async () => {
    renderAt("/dashboard");
    await screen.findByText(/ainda não cadastrou spots/);
    act(() => socketHandlers.session_expired());
    expect(await screen.findByRole("button", { name: "Entrar" })).toBeTruthy();
    expect(localStorage.getItem("aircnc.session")).toBeNull();
  });

  it("volta ao login quando a conexão é recusada por token inválido, mas não por falha de rede", async () => {
    renderAt("/dashboard");
    await screen.findByText(/ainda não cadastrou spots/);
    act(() => socketHandlers.connect_error(new Error("xhr poll error")));
    expect(screen.getByText(/ainda não cadastrou spots/)).toBeTruthy();
    act(() => socketHandlers.connect_error(new Error("unauthorized")));
    expect(await screen.findByRole("button", { name: "Entrar" })).toBeTruthy();
    expect(localStorage.getItem("aircnc.session")).toBeNull();
  });
});

describe("cadastro de spot", () => {
  const img = { type: "image/png", size: 1000 };
  it("valida imagem, empresa, tecnologias e valor", () => {
    expect(validateSpot({ thumbnail: null, company: "", techs: "", price: "" })).toBe("Escolha uma imagem do espaço.");
    expect(validateSpot({ thumbnail: { type: "text/html", size: 1 }, company: "A", techs: "Go", price: "" })).toMatch(/JPEG/);
    expect(validateSpot({ thumbnail: { ...img, size: 3e6 }, company: "A", techs: "Go", price: "" })).toMatch(/2 MB/);
    expect(validateSpot({ thumbnail: img, company: "A", techs: " , ", price: "" })).toMatch(/tecnologia/);
    expect(validateSpot({ thumbnail: img, company: "A", techs: "Go", price: "abc" })).toMatch(/valor/);
    expect(validateSpot({ thumbnail: img, company: "A", techs: "Go", price: "79,90" })).toBe("");
  });
});
describe("valor da diária", () => {
  it("lê o formato brasileiro: ponto de milhar não vira centavo", () => {
    expect(["1.500", "1.500,00", "R$ 1.500", "79,90", "79.90", "80"].map(parsePrice)).toEqual([1500, 1500, 1500, 79.9, 79.9, 80]);
    expect(["abc", "1.50.0", "0.500", "-5", ""].every((t) => Number.isNaN(parsePrice(t)))).toBe(true);
  });
});

describe("falha de rede", () => {
  const offline = () => { globalThis.fetch = vi.fn(async () => { throw new TypeError("Failed to fetch"); }); };

  it("login sem servidor mostra aviso de conexão", async () => {
    offline();
    renderAt("/");
    await userEvent.type(screen.getByLabelText(/E-MAIL/), "rh@example.com");
    await userEvent.type(screen.getByLabelText(/SENHA/), "senha-forte-123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Não foi possível falar com o servidor/);
    expect(screen.getByRole("button", { name: "Entrar" }).disabled).toBe(false);
  });

  it("painel sem servidor mostra o erro e não o estado vazio", async () => {
    localStorage.setItem("aircnc.session", JSON.stringify({ token: "t", email: "rh@example.com" }));
    offline();
    renderAt("/dashboard");
    expect((await screen.findByRole("alert")).textContent).toMatch(/Verifique sua conexão/);
    expect(screen.queryByText(/ainda não cadastrou spots/)).toBeNull();
    expect(localStorage.getItem("aircnc.session")).not.toBeNull();
  });
});
/* Fim de app.test.jsx */
