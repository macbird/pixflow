# Cachetão — App de placar (especificação para implementação futura)

Documento de planejamento do aplicativo mobile para marcar a pontuação de uma mesa de **cachetão** (cacheta). Reúne as decisões já fechadas com o cliente, o fluxo de telas (com mockups renderizados) e o modelo de dados, para servir de base quando formos implementar.

> Status: **implementado**. O app vive em [`apps/cachetao/cachetao.html`](../../apps/cachetao/cachetao.html) — arquivo único, offline, horizontal, com cadastro pré-jogo + cards 16:9 com foto, seguindo este documento. Os mockups abaixo estão em **retrato**; o app final é **horizontal** (os cards ficam em fileira).

---

## 1. Regras de pontuação

Cada jogador tem um total de pontos ("vidas"). A cada **mão**:

| Resultado | Efeito nos pontos |
| --- | --- |
| **Ganhou** | mantém os pontos (0) |
| **Correu** | perde **1** ponto (−1) |
| **Perdeu** | perde **2** pontos (−2) |

- Começa com **N pontos** por jogador — **configurável** por partida (padrão **10**).
- Quem chega a **0 é eliminado**. Vence o **último de pé**.
- Os valores −1 (correu) e −2 (perdeu) devem ser **ajustáveis** nas configurações (varia de mesa pra mesa).
- **Recompra de vida** (jogador eliminado volta pagando): opção **desligável** (padrão desligada). *(a confirmar)*

---

## 2. Conceitos

- **Cadastro (elenco):** lista fixa de jogadores com **foto + nome**, feita **antes do jogo** e **persistente** entre partidas.
- **Partida:** uma rodada completa do jogo, com os participantes escolhidos do elenco e os pontos iniciais definidos.
- **Mão:** cada rodada de disputa dentro da partida.

### Como roda uma mão (modelo aprovado)

1. **Seleciona quem vai jogar** a mão (entre os participantes da partida).
2. Quem **ficou de fora corre** automaticamente → **−1** cada.
3. Entre os selecionados, **marca-se quem ganhou** (mantém os pontos); **todos os outros selecionados perdem −2**.

Cada jogador aparece como um **card 16:9 com foto, nome e pontuação**.

---

## 3. Fluxo de telas

### 1 · Cadastro pré-jogo
Elenco fixo de jogadores (foto + nome), salvo para todas as partidas. "+" tira/anexa foto e cadastra (até 12).

<img src="telas/01-cadastro.png" width="300" alt="Tela de cadastro de jogadores" />

### 2 · Novo jogo
Escolhe quem entra na partida e ajusta os **pontos iniciais**.

<img src="telas/02-novo-jogo.png" width="300" alt="Tela de novo jogo com seleção de participantes" />

### 3 · Placar
Pontuação atual em cards, líder em destaque. Botão **Nova mão**.

<img src="telas/03-placar.png" width="300" alt="Tela de placar" />

### 4 · Quem joga
Seleciona quem entra na mão. Os não selecionados **correm (−1)** automaticamente.

<img src="telas/04-quem-joga.png" width="300" alt="Tela de seleção de quem joga a mão" />

### 5 · Quem ganhou
Só os selecionados disputam. Marca-se o **vencedor (mantém)**; os outros **perdem −2**.

<img src="telas/05-quem-ganhou.png" width="300" alt="Tela de disputa, marcar o vencedor" />

### 6 · Resumo
Mostra o que cada um fez na mão e os novos pontos. Permite **desfazer**.

<img src="telas/06-resumo.png" width="300" alt="Tela de resumo da mão" />

### 7 · Fim de jogo
Quando sobra um, aparece o **campeão** em destaque. "Novo jogo" mantém o elenco.

<img src="telas/07-fim-de-jogo.png" width="300" alt="Tela de fim de jogo com o campeão" />

---

## 4. Design do card do jogador (16:9)

- Proporção **16:9**, foto do jogador cobrindo a área (`object-fit: cover`).
- Rodapé com **nome** (esquerda) e **pontuação** (direita).
- **Badge** no canto (estado da mão): `joga`, `corre/−1`, `vence`, `perde/−2`, `líder`, `fora`.
- Selo de **selecionado** (✓) quando o card está escolhido.
- Estados visuais: normal, selecionado, vencedor (destaque dourado), apagado (correu/eliminado).
- Tema visual "mesa de feltro" (verde), mobile-first.

---

## 5. Fotos de exemplo geradas

Usadas nos mockups acima (placeholders — no app, cada jogador terá a própria foto):

<p>
  <img src="assets/player-lucas.jpg" width="130" alt="Lucas" />
  <img src="assets/player-bia.jpg" width="130" alt="Bia" />
  <img src="assets/player-caio.jpg" width="130" alt="Caio" />
  <img src="assets/player-duda.jpg" width="130" alt="Duda" />
  <img src="assets/player-rafa.jpg" width="130" alt="Rafa" />
  <img src="assets/player-nina.jpg" width="130" alt="Nina" />
</p>

---

## 6. Modelo de dados (proposta)

```ts
type Jogador = {
  id: string;
  nome: string;
  foto?: string;        // data URL / caminho local da imagem
};

type Participante = {
  jogadorId: string;
  pontos: number;
  eliminado: boolean;
};

type ResultadoMao = "ganhou" | "correu" | "perdeu";

type Mao = {
  numero: number;
  // quem disputou e o resultado; ausentes = correram (−1)
  resultados: Record<string, ResultadoMao>;
  snapshotAntes: Record<string, { pontos: number; eliminado: boolean }>; // para desfazer
};

type Config = {
  pontosIniciais: number;   // padrão 10
  valorCorreu: number;      // padrão 1
  valorPerdeu: number;      // padrão 2
  recompraHabilitada: boolean; // padrão false
};

type Partida = {
  id: string;
  config: Config;
  participantes: Participante[];
  maos: Mao[];
  encerrada: boolean;
};

type Estado = {
  elenco: Jogador[];     // cadastro persistente
  partidaAtual?: Partida;
};
```

**Persistência:** tudo no aparelho (`localStorage`/IndexedDB). As fotos ficam locais.

---

## 7. Funcionalidades

**MVP**
- Cadastro pré-jogo (foto + nome), até 12, persistente.
- Novo jogo: seleção de participantes + pontos iniciais.
- Mão: selecionar quem joga → quem correu (−1) automático → marcar vencedor (resto −2).
- Placar com líder, eliminação a 0, fim de jogo com campeão.
- Resumo da mão, **desfazer** última mão, correção manual de pontos.
- Persistência local (continua de onde parou).

**Fase 2 (futuro)**
- Recompra de vida (opção).
- Partidas anteriores / histórico salvo.
- Estatísticas por jogador (vitórias, etc.).
- Temas/cores, som e vibração, compartilhar resultado.

---

## 8. Notas técnicas

- **Entrega:** PWA (web instalável, offline) no MVP; caminho para nativo (Expo/React Native) depois, se for publicar nas lojas.
- **Fotos:** captura por câmera/galeria; redimensionar antes de salvar para não pesar o armazenamento local.
- **Idioma:** português (pt-BR).
- **Orientação:** retrato, mobile-first.

---

## 9. Decisões

**Fechadas:** regras de pontuação; até 12 jogadores; mão = selecionar quem joga (resto corre −1) e marcar o vencedor (resto −2); cards 16:9 com foto + nome + pontos; cadastro pré-jogo persistente; navegação das 7 telas.

**Em aberto:** recompra de vida (incluir ou não); valor padrão de pontos iniciais (assumido 10); PWA vs nativo para a entrega final.
