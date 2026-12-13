export type RoundResult = 'ganhou' | 'correu' | 'perdeu'

export interface Player {
  id: string
  name: string
  color: string
  score: number
  eliminatedAtRound: number | null
}

export interface RoundEntry {
  playerId: string
  result: RoundResult
}

export interface HistoryItem {
  round: number
  entries: RoundEntry[]
  /** snapshot of scores before this round, for undo */
  before: { id: string; score: number; eliminatedAtRound: number | null }[]
}

export interface GameState {
  startingScore: number
  round: number
  players: Player[]
  history: HistoryItem[]
  createdAt: number
}

export const RESULT_DELTA: Record<RoundResult, number> = {
  ganhou: 0,
  correu: -1,
  perdeu: -2,
}

export const RESULT_LABEL: Record<RoundResult, string> = {
  ganhou: 'Ganhou',
  correu: 'Correu',
  perdeu: 'Perdeu',
}
