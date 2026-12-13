// Placar de Cachetão — app mobile (PWA), sem dependências externas.
// Regras de pontuação (definidas pelo usuário):
//   • Ganhou  →  mantém os pontos (0)
//   • Correu  →  perde 1 ponto  (-1)
//   • Perdeu  →  perde 2 pontos (-2)
// Jogador é eliminado ao chegar (ou passar) de 0 pontos. Vence quem sobrar.

const MAX_PLAYERS = 12;
const MIN_PLAYERS = 2;
const STORAGE_KEY = "cachetao.state.v1";

const DELTA = { win: 0, run: -1, lose: -2 };
const OUTCOME_LABEL = {
  win: { t: "Ganhou", d: "mantém", chip: "win" },
  run: { t: "Correu", d: "−1", chip: "run" },
  lose: { t: "Perdeu", d: "−2", chip: "lose" },
};

const SUITS = [
  { s: "♥", color: "red" },
  { s: "♠", color: "black" },
  { s: "♦", color: "red" },
  { s: "♣", color: "black" },
];

const root = document.getElementById("app");

/** @typedef {{id:string,name:string,points:number,eliminated:boolean,suit:number}} Player */

let state = loadState() || freshState();

// Rascunho da rodada em edição (fora do estado persistido).
let draft = null;

/* ----------------------------- Estado ----------------------------- */

function freshState() {
  return {
    phase: "setup",
    startingPoints: 10,
    players: [newPlayer(""), newPlayer("")],
    rounds: [],
  };
}

function newPlayer(name) {
  return {
    id: "p" + Math.random().toString(36).slice(2, 9),
    name,
    points: 0,
    eliminated: false,
    suit: Math.floor(Math.random() * SUITS.length),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.players)) return null;
    return s;
  } catch {
    return null;
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* armazenamento indisponível — segue sem persistir */
  }
}

function setState(patch) {
  state = { ...state, ...patch };
  saveState();
  render();
}

/* --------------------------- Utilitários --------------------------- */

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

const activePlayers = () => state.players.filter((p) => !p.eliminated);

function validPlayers() {
  return state.players.filter((p) => p.name.trim().length > 0);
}

function buzz(ms = 12) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

function suitSvg(index, extraClass = "") {
  const suit = SUITS[index % SUITS.length];
  const tpl = document.getElementById("suit-template");
  const svg = tpl.content.firstElementChild.cloneNode(true);
  if (extraClass) svg.classList.add(extraClass);
  return { color: suit.color, html: svg.outerHTML };
}

/* ------------------------------ Render ----------------------------- */

function render() {
  if (state.phase === "setup") renderSetup();
  else renderGame();
  if (draft) renderRoundSheet();
}

/* --------- Tela 1: cadastro de jogadores + configuração --------- */

function renderSetup() {
  const canAdd = state.players.length < MAX_PLAYERS;
  const ready = validPlayers().length >= MIN_PLAYERS;

  const rows = state.players
    .map((p, i) => {
      const a = suitSvg(p.suit);
      return `
      <li class="player-row" data-id="${p.id}">
        <div class="avatar ${a.color}" data-act="suit" role="button" title="Trocar naipe">
          ${a.html}
          <span class="badge">${i + 1}</span>
        </div>
        <input class="name" type="text" inputmode="text" maxlength="18"
          placeholder="Jogador ${i + 1}" value="${esc(p.name)}" data-act="name" />
        <button class="remove-btn" data-act="remove" aria-label="Remover jogador">✕</button>
      </li>`;
    })
    .join("");

  root.innerHTML = `
    ${header(false)}
    <div class="panel">
      <div class="config">
        <label>Pontos iniciais
          <span class="sub">cada jogador começa com esse total</span>
        </label>
        <div class="stepper" data-act="points-stepper">
          <button data-step="-1" aria-label="Menos">−</button>
          <span class="value">${state.startingPoints}</span>
          <button data-step="1" aria-label="Mais">+</button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="section-title">
        <h2>Jogadores</h2>
        <span class="hint">${state.players.length}/${MAX_PLAYERS}</span>
      </div>
      <ul class="players">${rows}</ul>
      <button class="add-btn" data-act="add" ${canAdd ? "" : "disabled"}>
        <span class="plus">+</span> Adicionar jogador
      </button>
    </div>

    <div class="panel">
      <div class="section-title"><h2>Como pontua</h2></div>
      <div class="rules">
        <div><span class="k win">Ganhou</span> mantém os pontos</div>
        <div><span class="k run">Correu</span> perde <b>1</b> ponto</div>
        <div><span class="k lose">Perdeu</span> perde <b>2</b> pontos</div>
        <div style="margin-top:6px">Quem zerar os pontos é <b>eliminado</b>. Vence quem sobrar.</div>
      </div>
    </div>

    <div class="actionbar"><div class="inner">
      <button class="btn btn-primary" data-act="start" ${ready ? "" : "disabled"}>
        Iniciar jogo
      </button>
    </div></div>
  `;
}

/* --------------- Tela 2: placar / rodadas em andamento --------------- */

function renderGame() {
  const winner = getWinner();
  const ordered = [...state.players].sort((a, b) => {
    if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
    return b.points - a.points;
  });
  const topPoints = Math.max(0, ...activePlayers().map((p) => p.points));

  const rows = ordered
    .map((p, i) => {
      const a = suitSvg(p.suit);
      const leader = !p.eliminated && !winner && p.points === topPoints && activePlayers().length > 1;
      const pips = pipsFor(p.points);
      return `
      <li class="score-row ${p.eliminated ? "out" : ""} ${leader ? "leader" : ""}"
          data-id="${p.id}" data-act="adjust">
        ${leader ? '<span class="crown">👑</span>' : ""}
        <span class="rank">${i + 1}</span>
        <div class="avatar ${a.color}">${a.html}</div>
        <div class="who">
          <div class="nm">${esc(p.name)}</div>
          <div class="meta">
            ${p.eliminated ? '<span class="tag-out">Fora</span>' : pips}
          </div>
        </div>
        <div class="pts">${p.points}<span class="lbl">pts</span></div>
      </li>`;
    })
    .join("");

  root.innerHTML = `
    ${header(true)}
    ${winner ? winnerBanner(winner) : ""}
    <div class="panel">
      <div class="section-title">
        <h2>Placar</h2>
        <span class="hint">Rodada ${state.rounds.length}</span>
      </div>
      <ul class="scoreboard">${rows}</ul>
    </div>

    <div class="panel">
      <div class="section-title">
        <h2>Histórico</h2>
        ${state.rounds.length ? '<span class="hint" data-act="undo" role="button">↶ Desfazer</span>' : ""}
      </div>
      ${historyList()}
    </div>

    <div class="actionbar"><div class="inner">
      <button class="btn btn-ghost" data-act="reset" aria-label="Reiniciar">↺</button>
      ${
        winner
          ? '<button class="btn btn-primary" data-act="newgame">Novo jogo</button>'
          : '<button class="btn btn-primary" data-act="new-round">+ Nova rodada</button>'
      }
    </div></div>
  `;
}

function pipsFor(points) {
  const cap = Math.min(state.startingPoints || points, 12);
  if (cap <= 0) return "";
  let html = '<span class="pips">';
  for (let i = 0; i < cap; i++) {
    html += `<span class="pip ${i < points ? "" : "empty"}"></span>`;
  }
  return html + "</span>";
}

function historyList() {
  if (!state.rounds.length) {
    return '<div class="empty-state">Nenhuma rodada ainda. Toque em <b>Nova rodada</b>.</div>';
  }
  const byId = Object.fromEntries(state.players.map((p) => [p.id, p]));
  const rows = state.rounds
    .map((r, idx) => {
      const chips = Object.entries(r.outcomes)
        .filter(([, k]) => k !== "win")
        .map(([id, k]) => {
          const pl = byId[id];
          if (!pl) return "";
          const L = OUTCOME_LABEL[k];
          return `<span class="chip ${L.chip}">${esc(pl.name)} ${L.d}</span>`;
        })
        .join("");
      return `
      <li class="hist-row">
        <span class="rn">R${idx + 1}</span>
        <span class="detail">${chips || "<span>todos mantiveram</span>"}</span>
      </li>`;
    })
    .reverse()
    .join("");
  return `<ul class="history">${rows}</ul>`;
}

function winnerBanner(p) {
  return `
    <div class="winner">
      <div class="crown-big">🏆</div>
      <h2>${esc(p.name)} venceu!</h2>
      <p>Último de pé com ${p.points} ${p.points === 1 ? "ponto" : "pontos"}.</p>
    </div>`;
}

function header(inGame) {
  return `
    <div class="topbar">
      <div class="brand">
        <img class="logo" src="icon.svg" alt="" />
        <div>
          <h1>Cachetão</h1>
          <small>Placar da mesa</small>
        </div>
      </div>
      ${
        inGame
          ? '<button class="icon-btn" data-act="to-setup" aria-label="Editar jogadores">⚙</button>'
          : ""
      }
    </div>`;
}

/* ---------------------- Folha da rodada (modal) ---------------------- */

function startRound() {
  draft = {};
  for (const p of activePlayers()) draft[p.id] = "win";
  renderRoundSheet();
}

function renderRoundSheet() {
  let el = document.getElementById("sheet-backdrop");
  if (!el) {
    el = document.createElement("div");
    el.id = "sheet-backdrop";
    el.className = "sheet-backdrop";
    document.body.appendChild(el);
  }

  const rows = activePlayers()
    .map((p) => {
      const kind = draft[p.id] || "win";
      const after = clampPoints(p.points + DELTA[kind]);
      const a = suitSvg(p.suit);
      const choices = ["win", "run", "lose"]
        .map((k) => {
          const L = OUTCOME_LABEL[k];
          return `
          <button class="choice" data-kind="${k}" data-pid="${p.id}"
            aria-pressed="${kind === k}">
            <span class="t">${L.t}</span><span class="d">${k === "win" ? "0" : L.d}</span>
          </button>`;
        })
        .join("");
      return `
      <div class="round-row">
        <div class="head">
          <div class="avatar ${a.color}" style="width:34px;height:34px">${a.html}</div>
          <span class="nm">${esc(p.name)}</span>
          <span class="now">${p.points} → <b>${after}</b></span>
        </div>
        <div class="choices">${choices}</div>
      </div>`;
    })
    .join("");

  el.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Nova rodada">
      <div class="grip"></div>
      <header>
        <h2>Nova rodada</h2>
        <span class="round-no">Rodada ${state.rounds.length + 1}</span>
      </header>
      <div class="scroll">${rows}</div>
      <footer>
        <button class="btn btn-ghost" data-act="cancel-round" style="flex:0 0 auto;min-width:96px">Cancelar</button>
        <button class="btn btn-primary" data-act="apply-round">Aplicar rodada</button>
      </footer>
    </div>`;
}

function closeRoundSheet() {
  draft = null;
  const el = document.getElementById("sheet-backdrop");
  if (el) el.remove();
}

function applyRound() {
  const outcomes = {};
  const prev = {};
  for (const p of state.players) {
    prev[p.id] = { points: p.points, eliminated: p.eliminated };
  }
  const players = state.players.map((p) => {
    if (p.eliminated || !(p.id in draft)) return { ...p };
    const kind = draft[p.id];
    outcomes[p.id] = kind;
    const points = clampPoints(p.points + DELTA[kind]);
    return { ...p, points, eliminated: points <= 0 };
  });

  const round = { outcomes, prev };
  setState({ players, rounds: [...state.rounds, round] });
  closeRoundSheet();
  buzz(18);
  render();
}

function undoRound() {
  if (!state.rounds.length) return;
  const rounds = state.rounds.slice();
  const last = rounds.pop();
  const players = state.players.map((p) => {
    const snap = last.prev[p.id];
    return snap ? { ...p, points: snap.points, eliminated: snap.eliminated } : p;
  });
  setState({ players, rounds });
}

function clampPoints(n) {
  return Math.max(0, n);
}

function getWinner() {
  if (!state.rounds.length) return null;
  const alive = activePlayers();
  return alive.length === 1 ? alive[0] : null;
}

/* ----------------------- Ações / começar jogo ----------------------- */

function startGame() {
  const players = validPlayers().map((p) => ({
    ...p,
    name: p.name.trim(),
    points: state.startingPoints,
    eliminated: false,
  }));
  setState({ phase: "game", players, rounds: [] });
}

function backToSetup() {
  // Mantém nomes e naipes; limpa pontuação e rodadas.
  const players = state.players.map((p) => ({ ...p, points: 0, eliminated: false }));
  setState({ phase: "setup", players, rounds: [] });
}

function resetGame() {
  if (!confirm("Reiniciar a partida? O placar atual será zerado.")) return;
  const players = state.players.map((p) => ({
    ...p,
    points: state.startingPoints,
    eliminated: false,
  }));
  setState({ players, rounds: [] });
}

function newGame() {
  const players = state.players.map((p) => ({
    ...p,
    points: state.startingPoints,
    eliminated: false,
  }));
  setState({ players, rounds: [] });
}

function adjustPoints(id) {
  const p = state.players.find((x) => x.id === id);
  if (!p || state.phase !== "game") return;
  const raw = prompt(`Corrigir pontos de ${p.name}:`, String(p.points));
  if (raw === null) return;
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return;
  const points = clampPoints(n);
  const players = state.players.map((x) =>
    x.id === id ? { ...x, points, eliminated: points <= 0 } : x,
  );
  setState({ players });
}

/* --------------------------- Eventos (delegação) --------------------------- */

document.addEventListener("click", (e) => {
  // Seleção de resultado dentro da folha de rodada (botões sem data-act).
  const choice = e.target.closest(".choice");
  if (choice && draft) {
    const pid = choice.getAttribute("data-pid");
    draft[pid] = choice.getAttribute("data-kind");
    buzz(8);
    renderRoundSheet();
    return;
  }

  const t = e.target.closest("[data-act]");
  if (!t) return;
  const act = t.getAttribute("data-act");
  const row = t.closest("[data-id]");
  const id = row && row.getAttribute("data-id");

  switch (act) {
    case "add":
      if (state.players.length < MAX_PLAYERS) setState({ players: [...state.players, newPlayer("")] });
      break;
    case "remove":
      if (state.players.length > 1) setState({ players: state.players.filter((p) => p.id !== id) });
      break;
    case "suit": {
      const players = state.players.map((p) =>
        p.id === id ? { ...p, suit: (p.suit + 1) % SUITS.length } : p,
      );
      setState({ players });
      break;
    }
    case "points-stepper": {
      const btn = e.target.closest("button[data-step]");
      if (!btn) break;
      const next = clampStart(state.startingPoints + Number(btn.getAttribute("data-step")));
      setState({ startingPoints: next });
      break;
    }
    case "start":
      startGame();
      break;
    case "to-setup":
      if (confirm("Editar jogadores? O placar atual será zerado.")) backToSetup();
      break;
    case "new-round":
      startRound();
      break;
    case "apply-round":
      applyRound();
      break;
    case "cancel-round":
      closeRoundSheet();
      break;
    case "undo":
      undoRound();
      break;
    case "reset":
      resetGame();
      break;
    case "newgame":
      newGame();
      break;
    case "adjust":
      if (id) adjustPoints(id);
      break;
  }
});

// Fechar a folha tocando no fundo.
document.addEventListener("click", (e) => {
  if (e.target.id === "sheet-backdrop") closeRoundSheet();
});

// Edição de nomes (sem re-render a cada tecla para não perder o foco).
document.addEventListener("input", (e) => {
  const input = e.target.closest('input.name[data-act="name"]');
  if (!input) return;
  const row = input.closest("[data-id]");
  const id = row.getAttribute("data-id");
  const p = state.players.find((x) => x.id === id);
  if (p) {
    p.name = input.value;
    saveState();
    const start = document.querySelector('[data-act="start"]');
    if (start) start.disabled = validPlayers().length < MIN_PLAYERS;
  }
});

function clampStart(n) {
  return Math.min(50, Math.max(1, n));
}

/* ------------------------------ PWA ------------------------------ */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

render();
