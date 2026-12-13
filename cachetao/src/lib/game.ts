import {
  type GameState,
  type Player,
  type RoundEntry,
  RESULT_DELTA,
} from './types'

export const MAX_PLAYERS = 12
export const MIN_PLAYERS = 2

export const PLAYER_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#f43f5e',
  '#84cc16',
]

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function makePlayer(name: string, index: number): Player {
  return {
    id: uid(),
    name: name.trim() || `Jogador ${index + 1}`,
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
    score: 0,
    eliminatedAtRound: null,
  }
}

export function createGame(names: string[], startingScore: number): GameState {
  const players = names.map((n, i) => {
    const p = makePlayer(n, i)
    p.score = startingScore
    return p
  })
  return {
    startingScore,
    round: 0,
    players,
    history: [],
    createdAt: Date.now(),
  }
}

export function isAlive(p: Player): boolean {
  return p.eliminatedAtRound === null
}

export function activePlayers(game: GameState): Player[] {
  return game.players.filter(isAlive)
}

/**
 * Apply a round of results. Only entries for players still alive are considered.
 * ganhou => keep, correu => -1, perdeu => -2. Players reaching 0 or less are eliminated.
 */
export function applyRound(game: GameState, entries: RoundEntry[]): GameState {
  const before = game.players.map((p) => ({
    id: p.id,
    score: p.score,
    eliminatedAtRound: p.eliminatedAtRound,
  }))

  const resultById = new Map(entries.map((e) => [e.playerId, e.result]))
  const nextRound = game.round + 1

  const players = game.players.map((p) => {
    if (!isAlive(p)) return p
    const result = resultById.get(p.id) ?? 'ganhou'
    const delta = RESULT_DELTA[result]
    const score = Math.max(0, p.score + delta)
    const eliminatedAtRound = score <= 0 ? nextRound : null
    return { ...p, score, eliminatedAtRound }
  })

  return {
    ...game,
    round: nextRound,
    players,
    history: [
      ...game.history,
      { round: nextRound, entries, before },
    ],
  }
}

export function undoLastRound(game: GameState): GameState {
  const last = game.history[game.history.length - 1]
  if (!last) return game
  const beforeById = new Map(last.before.map((b) => [b.id, b]))
  const players = game.players.map((p) => {
    const b = beforeById.get(p.id)
    if (!b) return p
    return { ...p, score: b.score, eliminatedAtRound: b.eliminatedAtRound }
  })
  return {
    ...game,
    round: game.round - 1,
    players,
    history: game.history.slice(0, -1),
  }
}

/** Manually adjust a single player's score (does not record round history). */
export function adjustScore(game: GameState, playerId: string, delta: number): GameState {
  const players = game.players.map((p) => {
    if (p.id !== playerId) return p
    const score = Math.max(0, p.score + delta)
    const eliminatedAtRound =
      score <= 0 ? (p.eliminatedAtRound ?? game.round) : null
    return { ...p, score, eliminatedAtRound }
  })
  return { ...game, players }
}

export function reviveOrEditPlayer(
  game: GameState,
  playerId: string,
  patch: Partial<Pick<Player, 'name' | 'score'>>,
): GameState {
  const players = game.players.map((p) => {
    if (p.id !== playerId) return p
    const next = { ...p, ...patch }
    if (patch.score !== undefined) {
      next.score = Math.max(0, patch.score)
      next.eliminatedAtRound = next.score <= 0 ? (p.eliminatedAtRound ?? game.round) : null
    }
    return next
  })
  return { ...game, players }
}

export interface GameStatus {
  finished: boolean
  winner: Player | null
}

export function getStatus(game: GameState): GameStatus {
  const alive = activePlayers(game)
  if (game.round > 0 && alive.length === 1) {
    return { finished: true, winner: alive[0] }
  }
  if (game.round > 0 && alive.length === 0) {
    return { finished: true, winner: null }
  }
  return { finished: false, winner: null }
}

export function rankedPlayers(game: GameState): Player[] {
  return [...game.players].sort((a, b) => {
    if (isAlive(a) !== isAlive(b)) return isAlive(a) ? -1 : 1
    if (!isAlive(a) && !isAlive(b)) {
      return (b.eliminatedAtRound ?? 0) - (a.eliminatedAtRound ?? 0)
    }
    return b.score - a.score
  })
}
