# Cachetão — Placar (app em arquivo único)

App mobile para marcar a pontuação de uma mesa de **cachetão**. É **um único arquivo** (`index.html`), **sem servidor, sem build e sem internet**: funciona 100% offline no celular e salva tudo no próprio aparelho.

> Funciona **na horizontal e na vertical** (responsivo) e tem botão de **tela cheia**.

## Como usar no celular

1. Passe o arquivo `index.html` para o celular (e-mail, WhatsApp, cabo, nuvem…) e abra no navegador — **ou** sirva a pasta e abra pela rede local (veja abaixo).
2. Use na orientação que preferir — **horizontal ou vertical** (o layout se adapta).
3. (Opcional) Toque no botão **⛶** para **tela cheia**.
4. (Opcional) Use **"Adicionar à tela inicial"** para abrir como app.

## Fluxo

1. **Cadastro (elenco):** cadastre cada jogador com **foto + nome** (até 12). Fica salvo pra todas as partidas. No elenco dá pra **reordenar** (botão **⇅ Reordenar**, com setas ◀ ▶) e a ordem fica salva.
2. **Novo jogo:** escolha quem entra e os **pontos iniciais** (em "Opções" dá pra ajustar os valores de correu/perdeu e ligar a recompra de vida).
3. **Placar:** pontuação atual em cards 16:9, líder em destaque.
   - **Corrigir pontos:** toque num jogador para **ajustar a pontuação** (corrige erros); zerar elimina.
   - **Adicionar jogador na partida:** botão **👤+** (um do elenco ou cadastrado na hora); entra com os pontos de **quem está mais corrido** (o menor placar atual).
   - **Reordenar a mesa:** botão **⇅** ativa o modo **arrastar e soltar** (arraste pela alça ⠿); a ordem da mesa fica salva na partida.
   - **Histórico de mãos:** link **🕑 Histórico** (ou menu **⋯**) mostra, mão a mão, quem ganhou/perdeu/correu e a variação de pontos.
4. **Nova mão → Quem joga:** selecione quem entra na mão; quem fica de fora **corre (−1)** automaticamente.
5. **Quem ganhou:** marque o **vencedor** (mantém os pontos); os outros da disputa **perdem −2**.
6. **Resumo:** mostra o que cada um fez e os novos pontos (dá pra **desfazer**).
7. **Fim de jogo:** quando sobra um, aparece o **campeão**.

### Regras de pontuação

- **Ganhou** → mantém os pontos
- **Correu** → −1
- **Perdeu** → −2
- Quem zera é **eliminado**; vence o último de pé.

## Persistência

- **Salvamento automático** a cada ação no **IndexedDB** do navegador (recarregou/fechou → continua de onde parou).
- As **fotos** são redimensionadas/recortadas em 16:9 antes de salvar, pra ficar leve.
- **Backup:** menu **⋯ → Exportar/Importar** gera/restaura um arquivo `.json` com elenco e partida (rede de segurança caso limpe os dados do navegador ou troque de aparelho).

## Rodar localmente (opcional, para testar no desktop)

```bash
cd apps/cachetao
python3 -m http.server 4180
# abra http://localhost:4180/ (use o modo responsivo na horizontal)
```

Obs.: o `localStorage`/IndexedDB funciona melhor servido por `http(s)` do que por `file://` em alguns navegadores.

## Especificação completa

Decisões, modelo de dados e mockups das telas: [`docs/cachetao/README.md`](../../docs/cachetao/README.md).
