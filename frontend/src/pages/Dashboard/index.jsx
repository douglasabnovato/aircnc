/* Painel da empresa: pedidos de reserva (carregados e em tempo real) e spots cadastrados */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { api, API_URL, expireSession } from "../../lib/api";
import { clearSession, getSession } from "../../lib/session";
import { dateBR, priceLabel } from "../../lib/format";
import "./styles.css";

/* Com `demo`, as chamadas vão para os dados inventados, e o tempo real fica desligado */
export default function Dashboard({ demo }) {
  const call = demo || api;
  const navigate = useNavigate();
  const [spots, setSpots] = useState([]);
  const [requests, setRequests] = useState([]);
  const [approved, setApproved] = useState([]);
  const [busy, setBusy] = useState(null);
  const [confirming, setConfirming] = useState(null);
  /* Pedidos que chegaram durante uma carga e pedidos já respondidos: a resposta da carga pode ser mais velha que eles */
  const arrived = useRef([]);
  const answered = useRef(new Set());
  const [state, setState] = useState({ loading: true, error: "", notice: "" });

  /* Sai da conta e volta ao login */
  const logout = useCallback(() => { clearSession(); navigate("/"); }, [navigate]);

  /* Pedidos pendentes e reservas aprovadas, juntando o que chegou enquanto a API respondia */
  const loadBookings = useCallback(async () => {
    arrived.current = [];
    const [pending, coming] = await Promise.all([call("/bookings/pending"), call("/bookings/approved")]);
    const extra = arrived.current.filter((b) => !pending.some((p) => p._id === b._id));
    setRequests([...pending, ...extra].filter((b) => !answered.current.has(b._id)));
    setApproved(coming);
  }, [call]);

  /* Carga completa do painel; o 401 já leva ao login em lib/api.js */
  const load = useCallback(async () => {
    setState((st) => ({ ...st, loading: true, error: "", failed: false }));
    try {
      const [s] = await Promise.all([call("/dashboard"), loadBookings()]);
      setSpots(s);
      setState((st) => ({ ...st, loading: false }));
    } catch (err) {
      setState({ loading: false, error: err.message, notice: "", failed: true });
    }
  }, [call, loadBookings]);

  useEffect(() => {
    load();
    if (demo) return undefined;
    const socket = io(API_URL, { auth: { token: getSession()?.token } });
    socket.on("booking_request", (b) => {
      arrived.current.push(b);
      setRequests((list) => (list.some((x) => x._id === b._id) ? list : [...list, b]));
    });
    /* Na volta de uma queda, busca o que chegou enquanto a conexão estava fora */
    socket.on("connect", () => { loadBookings().catch(() => undefined); });
    /* Token vencido: o servidor encerra o tempo real (ou recusa a conexão) e o painel volta ao login */
    socket.on("session_expired", expireSession);
    socket.on("connect_error", (err) => { if (err?.message === "unauthorized") expireSession(); });
    return () => { socket.disconnect(); };
  }, [demo, load, loadBookings]);

  /* Aprova ou rejeita um pedido e o remove da lista */
  async function answer(id, kind) {
    setBusy(id);
    try {
      await call(`/bookings/${id}/${kind}`, { method: "POST" });
      answered.current.add(id);
      setRequests((list) => list.filter((r) => r._id !== id));
      setState((st) => ({ ...st, error: "", notice: kind === "approvals" ? "Reserva aprovada." : "Reserva rejeitada." }));
      loadBookings().catch(() => undefined);
    } catch (err) {
      setState((st) => ({ ...st, error: err.message, notice: "" }));
      /* 409: respondida em outra aba ou data já ocupada; a lista da API diz qual */
      if (err.status === 409) loadBookings().catch(() => undefined);
    } finally {
      setBusy(null);
      setConfirming(null);
    }
  }

  return (
    <>
      <div className="toolbar">
        <h1>Meus spots</h1>
        {demo
          ? <Link to="/" className="link">Sair da demonstração</Link>
          : <button type="button" className="link" onClick={logout}>Sair ({getSession()?.email})</button>}
      </div>
      <p className="notice" role="status">{state.notice}</p>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.failed && <button type="button" className="retry" onClick={load}>Tentar de novo</button>}

      {requests.length > 0 && (
        <section aria-labelledby="req-title">
          <h2 id="req-title" className="sr-only">Pedidos de reserva</h2>
          <ul className="notifications">
            {requests.map((r) => (
              <li key={r._id}>
                <p><strong>{r.user?.email}</strong> está solicitando uma reserva em <strong>{r.spot?.company}</strong> para a data <strong>{dateBR(r.date)}</strong>.</p>
                {confirming === r._id && <p id={`warn-${r._id}`}>Rejeitar é definitivo: a pessoa não poderá pedir esta data de novo.</p>}
                {/* Na confirmação, "CANCELAR" ocupa o lugar de "REJEITAR": um toque duplo não rejeita sem querer */}
                {confirming === r._id
                  ? <button key="confirm" type="button" className="reject" disabled={busy === r._id} aria-describedby={`warn-${r._id}`} onClick={() => answer(r._id, "rejections")}>CONFIRMAR REJEIÇÃO</button>
                  : <button key="accept" type="button" className="accept" disabled={busy === r._id} onClick={() => answer(r._id, "approvals")}>ACEITAR</button>}
                <button key="reject" type="button" className="reject" disabled={busy === r._id} aria-describedby={confirming === r._id ? `warn-${r._id}` : undefined}
                  onClick={() => setConfirming(confirming === r._id ? null : r._id)}>{confirming === r._id ? "CANCELAR" : "REJEITAR"}</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {approved.length > 0 && (
        <section aria-labelledby="ok-title" className="approved">
          <h2 id="ok-title">Próximas reservas</h2>
          <ul>
            {approved.map((r) => <li key={r._id}><strong>{dateBR(r.date)}</strong> · {r.spot?.company} · {r.user?.email}</li>)}
          </ul>
        </section>
      )}

      {state.loading ? <p role="status">Carregando spots…</p> : spots.length === 0 && !state.error ? (
        <p className="empty">Você ainda não cadastrou spots. Comece pelo botão abaixo.</p>
      ) : (
        <ul className="spot-list">
          {spots.map((s) => (
            <li key={s._id}>
              <img src={s.thumbnail_url} alt="" loading="lazy" width="200" height="120" />
              <strong>{s.company}</strong>
              <span>{priceLabel(s.price)}</span>
              <span className="techs">{s.techs.join(", ")}</span>
            </li>
          ))}
        </ul>
      )}
      {demo ? <Link to="/" className="btn">Criar conta e cadastrar spot</Link> : <Link to="/new" className="btn">Cadastrar novo spot</Link>}
    </>
  );
}
/* Fim de Dashboard/index.jsx */
