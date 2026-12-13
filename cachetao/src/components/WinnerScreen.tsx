import { Crown, RotateCcw, Users } from 'lucide-react'
import { PlayerAvatar } from './PlayerAvatar'
import type { Player } from '../lib/types'

interface Props {
  winner: Player | null
  round: number
  onPlayAgain: () => void
  onNewGame: () => void
}

export function WinnerScreen({ winner, round, onPlayAgain, onNewGame }: Props) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-6 py-10 text-center">
      <Crown className="mb-4 animate-pop text-amber-400" size={56} fill="currentColor" />
      {winner ? (
        <>
          <p className="text-sm font-bold uppercase tracking-widest text-teal-200/70">
            Vencedor
          </p>
          <div className="my-5 animate-pop">
            <PlayerAvatar name={winner.name} color={winner.color} size={120} />
          </div>
          <h1 className="text-4xl font-black text-white">{winner.name}</h1>
          <p className="mt-2 text-teal-200/80">
            Último de pé com <b className="text-white">{winner.score}</b> pontos, em {round}{' '}
            {round === 1 ? 'rodada' : 'rodadas'}.
          </p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-black text-white">Fim de jogo</h1>
          <p className="mt-2 text-teal-200/80">Todos foram eliminados.</p>
        </>
      )}

      <div className="mt-10 w-full space-y-3">
        <button
          onClick={onPlayAgain}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-400 to-emerald-500 py-4 text-lg font-black text-emerald-950 shadow-lg active:scale-[0.98]"
        >
          <RotateCcw size={22} /> Jogar de novo
        </button>
        <button
          onClick={onNewGame}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/10 py-4 text-lg font-bold text-white active:scale-[0.98]"
        >
          <Users size={22} /> Novo jogo
        </button>
      </div>
    </div>
  )
}
