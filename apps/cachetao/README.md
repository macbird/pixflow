# Placar de Cachetão

App mobile (PWA) para marcar as pontuações de uma mesa de **cachetão** (cacheta). Funciona offline, pode ser instalado na tela inicial do celular e guarda a partida automaticamente no próprio aparelho.

## Funcionalidades

- Cadastro de **até 12 jogadores** (mínimo 2), com nome e naipe.
- **Pontos iniciais** configuráveis (padrão: 10) — cada jogador começa com esse total.
- Pontuação por rodada seguindo as regras da mesa:
  - **Ganhou** → mantém os pontos (0)
  - **Correu** → perde **1** ponto (−1)
  - **Perdeu** → perde **2** pontos (−2)
- Jogador que **zera** os pontos é eliminado automaticamente. Vence quem sobrar.
- Placar ordenado, destaque do líder 👑, histórico de rodadas e **desfazer** última rodada.
- Correção manual de pontos (toque no jogador no placar) e reinício da partida.
- Salva o estado no `localStorage` (continua de onde parou ao reabrir).

## Como rodar localmente

É um app estático, sem build. Basta servir a pasta por HTTP (o service worker exige `http(s)`):

```bash
cd apps/cachetao
python3 -m http.server 4173
# abra http://localhost:4173 no navegador (de preferência no modo responsivo/celular)
```

## Instalar no celular

Abra a URL no Chrome (Android) ou Safari (iOS) e use **"Adicionar à tela inicial"**. O app passa a abrir em tela cheia e funciona sem internet.

## Estrutura

```
apps/cachetao/
├── index.html            # marcação + template do naipe
├── styles.css            # tema "mesa de feltro", mobile-first
├── app.js                # estado, regras de pontuação e render (sem dependências)
├── manifest.webmanifest  # metadados do PWA
├── sw.js                 # service worker (cache offline)
├── icon.svg              # ícone do app
└── icon-maskable.svg     # ícone maskable (Android)
```
