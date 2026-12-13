import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { Sheet } from './Sheet'
import { PlayerAvatar } from './PlayerAvatar'
import { activePlayers } from '../lib/game'
import {
  RESULT_DELTA,
  RESULT_LABEL,
  type GameState,
  type RoundEntry,
  type RoundResult,
} from '../lib/types'

interface Props {
  open: boolean
  game: GameState
  onClose: () => void
  onApply: (entries: RoundEntry[]) => void
}

const RESULTS: RoundResult[] = ['ganhou', 'correu', 'perdeu']

const BTN_STYLE: Record<RoundResult, string> = {
  ganhou: 'bg-emerald-500 text-emerald-950',
  correu: 'bg-amber-400 text-amber-950',
  perdeu: 'bg-rose-500 text-white',
}

export function RoundSheet({ open, game, onClose, onApply }: Props) {
  const players = useMemo(() => activePlayers(game), [game])
  const [choices, setChoices] = useState<Record<string, RoundResult>>({})

  const effective: Record<string, RoundResult> = {}
  for (const p of players) effective[p.id] = choices[p.id] ?? 'ganhou'

  function setChoice(id: string, result: RoundResult) {
    setChoices((prev) => ({ ...prev, [id]: result }))
  }

  function apply() {
    const entries: RoundEntry[] = players.map((p) => ({
      playerId: p.id,
      result: effective[p.id],
    }))
    onApply(entries)
    setChoices({})
  }

  return (
    <Sheet open={open} onClose={onClose} title={`Rodada ${game.round + 1}`}>
      <p className="mb-4 text-sm text-teal-200/70">
        Marque o resultado de cada jogador nesta rodada.
      </p>
      <ul className="space-y-3">
        {players.map((p) => (
          <li key={p.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="mb-2 flex items-center gap-3">
              <PlayerAvatar name={p.name} color={p.color} size={36} />
              <span className="flex-1 truncate font-bold text-white">{p.name}</span>
              <span className="text-sm font-semibold tabular-nums text-teal-200/80">
                {p.score} pts
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {RESULTS.map((r) => {
                const selected = effective[p.id] === r
                const delta = RESULT_DELTA[r]
                return (
                  <button
                    key={r}
                    onClick={() => setChoice(p.id, r)}
                    className={`rounded-xl py-2 text-sm font-extrabold transition active:scale-95 ${
                      selected ? BTN_STYLE[r] : 'bg-white/10 text-white/70'
                    }`}
                  >
                    {RESULT_LABEL[r]}
                    <span className="block text-[11px] font-bold opacity-80">
                      {delta === 0 ? 'mantém' : delta}
                    </span>
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ul>

      <button
        onClick={apply}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-500 py-4 text-lg font-black text-emerald-950 shadow-lg active:scale-[0.98]"
      >
        <Check size={22} /> Aplicar rodada
      </button>
    </Sheet>
  )
}
