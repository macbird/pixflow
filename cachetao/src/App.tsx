import { useState } from 'react'
import { RotateCcw, Users, Spade } from 'lucide-react'
import { SetupScreen } from './components/SetupScreen'
import { Scoreboard } from './components/Scoreboard'
import { RoundSheet } from './components/RoundSheet'
import { PlayerSheet } from './components/PlayerSheet'
import { WinnerScreen } from './components/WinnerScreen'
import { Sheet } from './components/Sheet'
import { useGame } from './lib/useGame'
import {
  adjustScore,
  applyRound,
  createGame,
  getStatus,
  reviveOrEditPlayer,
  undoLastRound,
} from './lib/game'
import type { GameState, RoundEntry } from './lib/types'

export default function App() {
  const { game, setGame, updateGame } = useGame()
  const [roundOpen, setRoundOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null)

  if (!game) {
    return (
      <Shell>
        <SetupScreen onStart={(g) => setGame(g)} />
      </Shell>
    )
  }

  const status = getStatus(game)

  function resetSamePlayers(g: GameState) {
    const names = g.players.map((p) => p.name)
    setGame(createGame(names, g.startingScore))
  }

  if (status.finished) {
    return (
      <Shell>
        <WinnerScreen
          winner={status.winner}
          round={game.round}
          onPlayAgain={() => resetSamePlayers(game)}
          onNewGame={() => setGame(null)}
        />
      </Shell>
    )
  }

  function handleApply(entries: RoundEntry[]) {
    updateGame((g) => applyRound(g, entries))
    setRoundOpen(false)
  }

  return (
    <Shell>
      <Scoreboard
        game={game}
        onOpenPlayer={setSelectedPlayerId}
        onNewRound={() => setRoundOpen(true)}
        onUndo={() => updateGame(undoLastRound)}
        onMenu={() => setMenuOpen(true)}
      />

      <RoundSheet
        open={roundOpen}
        game={game}
        onClose={() => setRoundOpen(false)}
        onApply={handleApply}
      />

      <PlayerSheet
        game={game}
        playerId={selectedPlayerId}
        onClose={() => setSelectedPlayerId(null)}
        onAdjust={(id, delta) => updateGame((g) => adjustScore(g, id, delta))}
        onRename={(id, name) => updateGame((g) => reviveOrEditPlayer(g, id, { name }))}
        onSetScore={(id, score) => updateGame((g) => reviveOrEditPlayer(g, id, { score }))}
      />

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Opções">
        <div className="space-y-3">
          <button
            onClick={() => {
              setMenuOpen(false)
              resetSamePlayers(game)
            }}
            className="flex w-full items-center gap-3 rounded-2xl bg-white/10 px-4 py-4 text-left font-bold text-white active:scale-[0.98]"
          >
            <RotateCcw size={22} className="text-teal-300" />
            <span>
              Reiniciar placar
              <span className="block text-xs font-normal text-teal-200/60">
                Mesmos jogadores, pontos zerados
              </span>
            </span>
          </button>
          <button
            onClick={() => {
              setMenuOpen(false)
              setGame(null)
            }}
            className="flex w-full items-center gap-3 rounded-2xl bg-white/10 px-4 py-4 text-left font-bold text-white active:scale-[0.98]"
          >
            <Users size={22} className="text-teal-300" />
            <span>
              Novo jogo
              <span className="block text-xs font-normal text-teal-200/60">
                Escolher novos jogadores
              </span>
            </span>
          </button>
        </div>
      </Sheet>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-full bg-gradient-to-b from-felt-800 via-felt-900 to-black text-white">
      <div className="pointer-events-none fixed left-1/2 top-1/2 -z-0 -translate-x-1/2 -translate-y-1/2 opacity-[0.04]">
        <Spade size={420} />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}
