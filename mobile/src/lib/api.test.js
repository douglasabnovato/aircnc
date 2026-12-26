/* Testes das funções puras do cliente da API */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, bookingStatus, splitTechs, priceLabel, dateBR } from "./api";

jest.mock("@react-native-async-storage/async-storage", () => ({ getItem: jest.fn(), removeItem: jest.fn() }));

test("splitTechs remove vazios e duplicados", () => {
  expect(splitTechs("React, react, , Node")).toEqual(["React", "Node"]);
});

test("priceLabel formata o preço ou mostra GRATUITO", () => {
  expect(priceLabel(50)).toBe("R$ 50,00/dia");
  expect(priceLabel(0)).toBe("GRATUITO");
});

test("dateBR converte a data", () => {
  expect(dateBR("2026-10-05")).toBe("05/10/2026");
});

test("401 com token guardado apaga o token; senha errada no login, não", async () => {
  global.fetch = jest.fn(async () => ({ ok: false, status: 401, json: async () => ({ errors: ["Sessão expirada."] }) }));
  AsyncStorage.getItem.mockResolvedValueOnce(null);
  await expect(api("/sessions", { method: "POST", body: {} })).rejects.toMatchObject({ status: 401 });
  expect(AsyncStorage.removeItem).not.toHaveBeenCalled();
  AsyncStorage.getItem.mockResolvedValueOnce("vencido");
  await expect(api("/bookings/mine")).rejects.toMatchObject({ status: 401 });
  expect(AsyncStorage.removeItem).toHaveBeenCalledWith("token");
});

test("bookingStatus separa rejeitada de sem resposta", () => {
  expect([true, false, null].map(bookingStatus)).toEqual(["Aprovada", "Rejeitada", "Esperando resposta"]);
});
/* Fim de api.test.js */
