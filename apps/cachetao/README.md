# Cachetão — Placar (app em arquivo único)

App mobile para marcar a pontuação de uma mesa de **cachetão**. É **um único arquivo** (`index.html`), **sem servidor, sem build e sem internet**: funciona 100% offline no celular e salva tudo no próprio aparelho.

> Funciona **na horizontal e na vertical** (responsivo) e **mantém a tela ligada** durante o uso (quando o navegador permite).

## Como usar no celular

1. Passe o arquivo `index.html` para o celular (e-mail, WhatsApp, cabo, nuvem…) e abra no navegador — **ou** sirva a pasta e abra pela rede local (veja abaixo).
2. Use na orientação que preferir — **horizontal ou vertical** (o layout se adapta).
3. (Opcional) Use **"Adicionar à tela inicial"** para abrir como app.
4. O header **← Voltar** aparece em todas as telas (exceto o início). No **placar**, voltar pede confirmação antes de sair da partida.

## Fluxo

1. **Cadastro (elenco):** cadastre cada jogador com **foto + nome** — **sem limite** de jogadores. Fica salvo pra todas as partidas. Dá pra **filtrar por nome**, **reordenar** (botão **⇅ Reordenar**, com setas ◀ ▶) e a ordem fica salva. O **Ranking**, **Histórico de partidas** e **Histórico de mãos** abrem em **tela cheia** com botão **← Voltar** (o voltar do Android também fecha essas telas em vez de sair do app).
2. **Novo jogo:** **filtre por nome** e toque na **ordem da mesa** (1º = #1). Máx. **12**; pontos em "Opções". Ao terminar, **Novo jogo** pergunta se quer **Mesma mesa** ou escolher de novo.
3. **Placar:** grade **3 colunas** preenchendo a tela (linhas esticadas, foto `cover`); em **Opções/Menu** dá pra escolher **Auto / 2 / 3** colunas e ligar/desligar **Preencher tela**. Bolinhas na **ordem das mãos**: **azul** = vitória, **vermelho** = derrota, **amarelo** = correu. **★ líder** na frente (pulso dourado ao assumir); **1 ponto** pulsa em vermelho o tempo todo. Ao aplicar a mão: **−N/+N** no centro; eliminação = foto cinza + badge **fora** (sem −N); fim de jogo anima o banner do campeão **com confete**; jogador que entra no meio faz fade-in; **desfazer** só dá flash discreto nos pontos. **▣ Placar grande**: 12 vagas, fotos retrato, conteúdo **90°** para a mesa.
   - **Corrigir pontos:** recurso escondido — **toque longo** num jogador do placar para ajustar (zerar elimina).
   - **Adicionar jogador na partida:** botão **👤+** (um do elenco ou cadastrado na hora); entra como se tivesse **corrido todas as mãos** até ali (pontos iniciais − mãos × valor de correr). Limite de **12 na mesa**.
   - **Reordenar a mesa:** botão **⇅** ativa o modo **arrastar e soltar** (arraste pela alça ⠿); a ordem da mesa fica salva na partida.
   - **Histórico de mãos:** link **🕑 Histórico** (ou menu **⋯**) mostra, mão a mão, quem ganhou/perdeu e a variação de pontos (**só quem jogou** a mão).
4. **Nova mão → Quem joga:** começa **ninguém selecionado** (só quem está com 1 ponto já entra marcado, pois não pode correr); selecione quem disputa — quem fica de fora **corre (−1)** automaticamente.
5. **Quem ganhou:** marque o **vencedor** (mantém os pontos); os outros da disputa **perdem −2**.
6. **Resumo:** mostra o que cada um fez e os novos pontos (dá pra **desfazer**).
7. **Fim de jogo:** quando sobra um, aparece o **campeão**.
8. **Partidas anteriores:** toda partida jogada fica **registrada** (botão **📋** no elenco ou menu **⋯ → "Partidas anteriores"**). Dá pra abrir cada uma e inspecionar a **classificação final** e o **histórico de mãos**.

### Regras de pontuação

- **Ganhou** → mantém os pontos
- **Correu** → −1
- **Perdeu** → −2
- Quem zera é **eliminado**; vence o último de pé.

## Persistência

- **Salvamento automático** a cada ação no **IndexedDB** do navegador (recarregou/fechou → continua de onde parou).
- **Arquivo de partidas:** cada partida concluída/substituída fica guardada (jogadores, vencedor e mãos) para inspeção futura.
- As **fotos** são redimensionadas/recortadas em 16:9 antes de salvar, pra ficar leve.
- **Backup:** menu **⋯ → Exportar/Importar** gera/restaura um arquivo `.json` com elenco e partida (rede de segurança caso limpe os dados do navegador ou troque de aparelho).

## APK Android

Há um wrapper Capacitor em [`../cachetao-apk`](../cachetao-apk) para gerar um **APK debug** instalável no celular (app offline, sem depender do link do Grok Build).

## Rodar localmente (opcional, para testar no desktop)

```bash
cd apps/cachetao
python3 -m http.server 4180
# abra http://localhost:4180/ (use o modo responsivo na horizontal)
```

Obs.: o `localStorage`/IndexedDB funciona melhor servido por `http(s)` do que por `file://` em alguns navegadores.

## Especificação completa

Decisões, modelo de dados e mockups das telas: [`docs/cachetao/README.md`](../../docs/cachetao/README.md).
