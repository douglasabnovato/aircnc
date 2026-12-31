/* Demonstração: a mesma interface da API, com dados inventados na memória da aba. Nada sai do navegador */
import { ApiError } from "./api";

/* Imagem simples de uma mesa de trabalho, na cor informada */
const mesa = (cor) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><rect width="200" height="120" fill="${cor}"/><rect x="70" y="32" width="60" height="38" rx="3" fill="#fff"/><path d="M96 70h8v10h-8z" fill="#fff"/><path d="M30 80h140v6H30zM42 86h6v26h-6zM152 86h6v26h-6z" fill="#39404f"/></svg>`)}`;

/* Data no formato da API, a partir de hoje */
const daqui = (dias) => new Date(Date.now() + dias * 86_400_000).toISOString().slice(0, 10);

/* Cria uma demonstração nova: as respostas valem até sair da tela */
export function criarDemo() {
  const spots = [
    { _id: "s1", company: "Empresa Exemplo", price: 80, techs: ["React", "Node.js"], thumbnail_url: mesa("#d9e2ec") },
    { _id: "s2", company: "Estúdio Modelo", price: null, techs: ["Python"], thumbnail_url: mesa("#f3d9c9") },
  ];
  const pedido = (id, email, dias, spot) => ({ _id: id, user: { email }, date: daqui(dias), spot: { company: spot.company } });
  let pendentes = [pedido("p1", "ana@example.com", 7, spots[0]), pedido("p2", "rui@example.com", 9, spots[1])];
  const aprovadas = [pedido("p3", "lia@example.com", 3, spots[0])];

  return async function api(path, { method = "GET" } = {}) {
    if (path === "/dashboard") return spots;
    if (path === "/bookings/pending") return [...pendentes];
    if (path === "/bookings/approved") return [...aprovadas].sort((a, b) => a.date.localeCompare(b.date));
    const [, id, resposta] = path.match(/^\/bookings\/(\w+)\/(approvals|rejections)$/) || [];
    const achado = method === "POST" && pendentes.find((p) => p._id === id);
    if (!achado) throw new ApiError(404, "Isto não existe na demonstração.");
    pendentes = pendentes.filter((p) => p !== achado);
    if (resposta === "approvals") aprovadas.push(achado);
    return achado;
  };
}
/* Fim de demo.js */
