import { useState } from 'react'
import { Plus, Trash2, Play, Minus, Spade } from 'lucide-react'
import { PlayerAvatar } from './PlayerAvatar'
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  PLAYER_COLORS,
  createGame,
} from '../lib/game'
import type { GameState } from '../lib/types'

interface Props {
  onStart: (game: GameState) => void
}

const SCORE_PRESETS = [5, 8, 10, 12, 15]

export function SetupScreen({ onStart }: Props) {
  const [names, setNames] = useState<string[]>(['', '', '', ''])
  const [startingScore, setStartingScore] = useState(10)

  const canAdd = names.length < MAX_PLAYERS
  const filledCount = names.filter((n) => n.trim()).length
  const canStart = names.length >= MIN_PLAYERS

  function addPlayer() {
    if (canAdd) setNames((prev) => [...prev, ''])
  }

  function removePlayer(index: number) {
    setNames((prev) => prev.filter((_, i) => i !== index))
  }

  function updateName(index: number, value: string) {
    setNames((prev) => prev.map((n, i) => (i === index ? value : n)))
  }

  function start() {
    if (!canStart) return
    onStart(createGame(names, startingScore))
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-4 pb-28 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <header className="mb-6 text-center">
        <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 shadow-lg">
          <Spade className="text-white" size={34} />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-white">Cachetão</h1>
        <p className="mt-1 text-sm text-teal-200/80">Placar da mesa</p>
      </header>

      <section className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-4">
        <label className="mb-3 block text-sm font-bold text-teal-100">
          Pontuação inicial
        </label>
        <div className="mb-3 flex items-center justify-center gap-4">
          <button
            onClick={() => setStartingScore((s) => Math.max(1, s - 1))}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white active:scale-90"
            aria-label="Diminuir pontuação inicial"
          >
            <Minus size={22} />
          </button>
          <span className="w-16 text-center text-4xl font-black tabular-nums text-white">
            {startingScore}
          </span>
          <button
            onClick={() => setStartingScore((s) => Math.min(99, s + 1))}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white active:scale-90"
            aria-label="Aumentar pontuação inicial"
          >
            <Plus size={22} />
          </button>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {SCORE_PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setStartingScore(p)}
              className={`rounded-full px-3 py-1 text-sm font-bold transition ${
                startingScore === p
                  ? 'bg-teal-400 text-emerald-950'
                  : 'bg-white/10 text-teal-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-teal-200/60">
          Correu −1 · Perdeu −2 · Ganhou mantém. Chegou a 0, saiu.
        </p>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-teal-100">
            Jogadores
          </h2>
          <span className="text-xs font-semibold text-teal-200/70">
            {names.length}/{MAX_PLAYERS}
          </span>
        </div>

        <ul className="space-y-2">
          {names.map((name, i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2 pr-3"
            >
              <PlayerAvatar
                name={name || `${i + 1}`}
                color={PLAYER_COLORS[i % PLAYER_COLORS.length]}
                size={40}
              />
              <input
                value={name}
                onChange={(e) => updateName(i, e.target.value)}
                placeholder={`Jogador ${i + 1}`}
                maxLength={16}
                className="min-w-0 flex-1 bg-transparent text-base font-semibold text-white placeholder:text-white/30 focus:outline-none"
              />
              {names.length > MIN_PLAYERS && (
                <button
                  onClick={() => removePlayer(i)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/40 active:scale-90 active:text-red-400"
                  aria-label={`Remover jogador ${i + 1}`}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </li>
          ))}
        </ul>

        {canAdd && (
          <button
            onClick={addPlayer}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-teal-400/40 py-3 font-bold text-teal-200 active:scale-[0.98]"
          >
            <Plus size={20} /> Adicionar jogador
          </button>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-felt-900/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-md">
          <button
            onClick={start}
            disabled={!canStart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-500 py-4 text-lg font-black text-emerald-950 shadow-lg transition active:scale-[0.98] disabled:opacity-40"
          >
            <Play size={22} fill="currentColor" />
            Começar jogo
          </button>
          {!canStart && (
            <p className="mt-2 text-center text-xs text-teal-200/60">
              Adicione pelo menos {MIN_PLAYERS} jogadores.
            </p>
          )}
          {canStart && filledCount < names.length && (
            <p className="mt-2 text-center text-xs text-teal-200/60">
              Sem nome? Vira “Jogador N” automaticamente.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
