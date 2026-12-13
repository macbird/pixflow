import { useEffect, useState } from 'react'
import { Minus, Plus, Skull, RotateCcw } from 'lucide-react'
import { Sheet } from './Sheet'
import { PlayerAvatar } from './PlayerAvatar'
import { isAlive } from '../lib/game'
import type { GameState, Player } from '../lib/types'

interface Props {
  game: GameState
  playerId: string | null
  onClose: () => void
  onAdjust: (playerId: string, delta: number) => void
  onRename: (playerId: string, name: string) => void
  onSetScore: (playerId: string, score: number) => void
}

export function PlayerSheet({
  game,
  playerId,
  onClose,
  onAdjust,
  onRename,
  onSetScore,
}: Props) {
  const player: Player | undefined = game.players.find((p) => p.id === playerId)
  const [name, setName] = useState('')

  useEffect(() => {
    if (player) setName(player.name)
  }, [player?.id])

  if (!player) return null
  const alive = isAlive(player)

  return (
    <Sheet open={!!playerId} onClose={onClose} title="Jogador">
      <div className="mb-5 flex flex-col items-center gap-3">
        <PlayerAvatar name={player.name} color={player.color} size={72} dimmed={!alive} />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => onRename(player.id, name)}
          maxLength={16}
          className="w-full rounded-xl bg-white/10 px-4 py-2 text-center text-lg font-bold text-white focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
      </div>

      <div className="mb-5 flex items-center justify-center gap-5">
        <button
          onClick={() => onAdjust(player.id, -1)}
          className="grid h-14 w-14 place-items-center rounded-full bg-rose-500/90 text-white active:scale-90"
          aria-label="Menos um ponto"
        >
          <Minus size={28} />
        </button>
        <div className="text-center">
          <span className="block text-6xl font-black tabular-nums text-white">
            {player.score}
          </span>
          <span className="text-xs font-semibold text-teal-200/60">pontos</span>
        </div>
        <button
          onClick={() => onAdjust(player.id, +1)}
          className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/90 text-white active:scale-90"
          aria-label="Mais um ponto"
        >
          <Plus size={28} />
        </button>
      </div>

      {alive ? (
        <button
          onClick={() => onSetScore(player.id, 0)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 font-bold text-rose-200 active:scale-[0.98]"
        >
          <Skull size={20} /> Eliminar jogador
        </button>
      ) : (
        <button
          onClick={() => onSetScore(player.id, Math.max(1, game.startingScore))}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 py-3 font-bold text-teal-200 active:scale-[0.98]"
        >
          <RotateCcw size={20} /> Reviver com {Math.max(1, game.startingScore)} pts
        </button>
      )}
    </Sheet>
  )
}
