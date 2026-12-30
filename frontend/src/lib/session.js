/* Sessão no navegador (token e e-mail); o acesso ao storage é protegido para modo privado */
const KEY = "aircnc.session";
/* Cópia para quando o navegador não deixa guardar: a sessão dura enquanto a aba não recarrega */
let memory = null;

/* Lê a sessão salva ou null */
export function getSession() {
  try { return JSON.parse(localStorage.getItem(KEY)) || memory; } catch { return memory; }
}

/* Salva a sessão após o login */
export function saveSession(session) {
  memory = null;
  try { localStorage.setItem(KEY, JSON.stringify(session)); } catch { memory = session; }
}

/* Remove a sessão (sair ou token expirado) */
export function clearSession() {
  memory = null;
  try { localStorage.removeItem(KEY); } catch { /* nada a limpar */ }
}
/* Fim de session.js */
