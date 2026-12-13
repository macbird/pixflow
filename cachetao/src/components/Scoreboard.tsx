import { Undo2, Plus, MoreVertical, Crown, Skull } from 'lucide-react'
import { PlayerAvatar } from './PlayerAvatar'
import { isAlive, rankedPlayers, activePlayers } from '../lib/game'
import type { GameState, Player } from '../lib/types'

interface Props {
  game: GameState
  onOpenPlayer: (id: string) => void
  onNewRound: () => void
  onUndo: () => void
  onMenu: () => void
}

export function Scoreboard({ game, onOpenPlayer, onNewRound, onUndo, onMenu }: Props) {
  const players = rankedPlayers(game)
  const alive = activePlayers(game)
  const leaderId = alive.length > 1 ? players.find(isAlive)?.id : undefined

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-4 pb-32 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Cachetão</h1>
          <p className="text-sm font-semibold text-teal-200/70">
            Rodada {game.round} · {alive.length} na mesa
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onUndo}
            disabled={game.history.length === 0}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white active:scale-90 disabled:opacity-30"
            aria-label="Desfazer rodada"
          >
            <Undo2 size={20} />
          </button>
          <button
            onClick={onMenu}
            className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white active:scale-90"
            aria-label="Menu"
          >
            <MoreVertical size={20} />
          </button>
        </div>
      </header>

      <ul className="grid grid-cols-2 gap-3">
        {players.map((p) => (
          <PlayerCard
            key={p.id}
            player={p}
            isLeader={p.id === leaderId}
            startingScore={game.startingScore}
            onClick={() => onOpenPlayer(p.id)}
          />
        ))}
      </ul>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-felt-900/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
        <button
          onClick={onNewRound}
          className="mx-auto flex w-full max-w-md items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-500 py-4 text-lg font-black text-emerald-950 shadow-lg active:scale-[0.98]"
        >
          <Plus size={24} /> Nova rodada
        </button>
      </div>
    </div>
  )
}

function PlayerCard({
  player,
  isLeader,
  startingScore,
  onClick,
}: {
  player: Player
  isLeader: boolean
  startingScore: number
  onClick: () => void
}) {
  const alive = isAlive(player)
  const pct = Math.max(0, Math.min(1, player.score / Math.max(1, startingScore)))

  return (
    <li>
      <button
        onClick={onClick}
        className={`relative flex w-full flex-col items-center gap-2 overflow-hidden rounded-2xl border p-3 text-center transition active:scale-95 ${
          alive
            ? 'border-white/10 bg-white/5'
            : 'border-white/5 bg-black/30'
        } ${isLeader ? 'ring-2 ring-amber-400/80' : ''}`}
      >
        {isLeader && (
          <span className="absolute left-2 top-2 text-amber-400">
            <Crown size={16} fill="currentColor" />
          </span>
        )}
        {!alive && (
          <span className="absolute right-2 top-2 text-rose-400/80">
            <Skull size={16} />
          </span>
        )}
        <PlayerAvatar name={player.name} color={player.color} size={52} dimmed={!alive} />
        <span className="w-full truncate text-sm font-bold text-white">{player.name}</span>
        <span
          className={`text-3xl font-black tabular-nums ${
            alive ? 'text-white' : 'text-white/30 line-through'
          }`}
        >
          {alive ? player.score : 'OUT'}
        </span>
        {alive && (
          <span className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <span
              className="block h-full rounded-full transition-all"
              style={{
                width: `${pct * 100}%`,
                background: player.color,
              }}
            />
          </span>
        )}
      </button>
    </li>
  )
}
