import { useCallback, useEffect, useState } from 'react'
import type { GameState } from './types'

const STORAGE_KEY = 'cachetao.game.v1'

function load(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as GameState
    if (!parsed || !Array.isArray(parsed.players)) return null
    return parsed
  } catch {
    return null
  }
}

function save(game: GameState | null) {
  try {
    if (game) localStorage.setItem(STORAGE_KEY, JSON.stringify(game))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore quota / private mode errors */
  }
}

export function useGame() {
  const [game, setGameState] = useState<GameState | null>(() => load())

  useEffect(() => {
    save(game)
  }, [game])

  const setGame = useCallback((next: GameState | null) => {
    setGameState(next)
  }, [])

  const updateGame = useCallback((fn: (g: GameState) => GameState) => {
    setGameState((prev) => (prev ? fn(prev) : prev))
  }, [])

  return { game, setGame, updateGame }
}
