# Cachetão — Placar

App mobile (PWA) para marcar a pontuação de um jogo de **cachetão**.

## Regras de pontuação

Cada jogador começa com uma pontuação inicial (configurável). A cada rodada:

- **Ganhou** → mantém os pontos (0)
- **Correu** → perde 1 ponto (−1)
- **Perdeu** → perde 2 pontos (−2)

Quem chega a **0 pontos é eliminado**. O **último de pé vence**.

## Recursos

- Até **12 jogadores**
- Entrada de rodada em lote (marca o resultado de todos de uma vez)
- Ajuste manual de pontos por jogador (tocando no card)
- Desfazer a última rodada
- Reiniciar placar (mesmos jogadores) ou começar um novo jogo
- Funciona offline e é instalável no celular (PWA)
- Progresso salvo automaticamente no aparelho (localStorage)

## Desenvolvimento

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # build de produção (gera dist/)
npm run preview    # pré-visualiza o build
node scripts/generate-icons.mjs  # regenera os ícones do PWA
```

Stack: React 19 + TypeScript + Vite + Tailwind CSS + vite-plugin-pwa.
