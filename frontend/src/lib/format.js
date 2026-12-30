/* Formatação de valores para exibição em pt-BR */
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/* Preço por dia ou GRATUITO */
export function priceLabel(price) {
  return price ? `${brl.format(price)}/dia` : "GRATUITO";
}

/* Valor digitado em reais → número: "1.500" e "1.500,00" são mil e quinhentos; "79,90" e "79.90" são 79,9. "0.500" e outro texto inválido → NaN */
export function parsePrice(text) {
  const s = String(text).trim().replace(/^R\$\s*/i, "");
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/.test(s)) return Number(s.replaceAll(".", "").replace(",", "."));
  return /^\d+([.,]\d{1,2})?$/.test(s) ? Number(s.replace(",", ".")) : NaN;
}

/* "2026-10-05" → "05/10/2026" */
export function dateBR(iso) {
  const [y, m, d] = String(iso).split("-");
  return d ? `${d}/${m}/${y}` : String(iso);
}
/* Fim de format.js */
