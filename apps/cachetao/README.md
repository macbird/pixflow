# Cachetão — Placar (app em arquivo único)

App mobile para marcar a pontuação de uma mesa de **cachetão**. É **um único arquivo** (`cachetao.html`), **sem servidor, sem build e sem internet**: funciona 100% offline no celular e salva tudo no próprio aparelho.

> Projetado para uso **na horizontal** (landscape) e em **tela cheia**.

## Como usar no celular

1. Passe o arquivo `cachetao.html` para o celular (e-mail, WhatsApp, cabo, nuvem…) e abra no navegador — **ou** sirva a pasta e abra pela rede local (veja abaixo).
2. Gire o celular na **horizontal**.
3. Toque no botão **⛶** (tela cheia). No Android instalado, ele trava na horizontal; no iPhone, o Safari não força a rotação, então aparece um aviso "gire o celular" quando estiver em pé.
4. (Opcional) Use **"Adicionar à tela inicial"** para abrir como app, em tela cheia.

## Fluxo

1. **Cadastro (elenco):** cadastre cada jogador com **foto + nome** (até 12). Fica salvo pra todas as partidas.
2. **Novo jogo:** escolha quem entra e os **pontos iniciais** (em "Opções" dá pra ajustar os valores de correu/perdeu e ligar a recompra de vida).
3. **Placar:** pontuação atual em cards 16:9, líder em destaque.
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
# abra http://localhost:4180/cachetao.html (use o modo responsivo na horizontal)
```

Obs.: o `localStorage`/IndexedDB funciona melhor servido por `http(s)` do que por `file://` em alguns navegadores.

## Especificação completa

Decisões, modelo de dados e mockups das telas: [`docs/cachetao/README.md`](../../docs/cachetao/README.md).
