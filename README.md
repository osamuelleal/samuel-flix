# Samuel Flix

Recomendador de filmes no estilo Netflix, **100% no navegador**. Você escolhe de 3 a 5 filmes, uma rede neural TensorFlow.js treina num Web Worker e devolve uma sessão só sua: hero, fileiras e o porquê de cada recomendação.

Projeto de portfólio da pós-graduação em **Engenharia de IA Aplicada (UniPDS)**. Não há backend, chave de API nem banco vetorial nesta versão.

## Ligação com o módulo da UniPDS

A arquitetura segue o gabarito `exemplo-01-ecommerce-recomendations-z` (parte 05), do módulo *Fundamentos de IA e LLMs para Programadores*:

[engenharia-de-software-com-ia-aplicada/exemplo-01-ecommerce-recomendations-z](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo01-fundamentos-de-ia-e-llms-para-programadores/exemplo-01-ecommerce-recomendations-z)

O que permanece igual:

- O treino roda num **Web Worker**, para a interface não travar.
- O modelo é um `tf.sequential` **128 → 64 → 32 → 1 (sigmoid)**.
- Otimizador **Adam (lr 0.01)**, perda **binaryCrossentropy**, métrica de acurácia.
- Cada filme vira um vetor numérico. Valores contínuos passam por `(valor - min) / (max - min)` e cada grupo de feature entra com um peso, como no gabarito (categoria 0.4, cor 0.3, preço 0.2, idade 0.1).
- O vetor de gosto é a **média** dos vetores dos filmes escolhidos — o mesmo papel de `encodeUser` quando a pessoa já tem histórico.
- Cada exemplo de treino é a concatenação `[vetor de gosto | vetor do filme]`, com rótulo **1 = combinou** e **0 = não combinou**.
- A recomendação é o `predict` em lote. A ordenação usa a sigmoid. A porcentagem na tela mistura esse score (65%) com o cosseno do filme em relação ao vetor de gosto (35%), porque num catálogo separável por gênero a sigmoid satura em 1 e todos os acertos apareceriam como 99%. O score cru da rede aparece no modal.

O que foi adaptado para filmes, ainda sem servidor:

| Gabarito (e-commerce) | Samuel Flix |
| --- | --- |
| categoria (one-hot, 0.4) | gêneros (multi-hot, 0.4) |
| cor (one-hot, 0.3) | clima / palavras-chave (multi-hot, 0.3) |
| preço normalizado (0.2) | ano de lançamento normalizado (0.2) |
| idade média de quem comprou (0.1) | nota normalizada (0.1) |
| `users.json` com compras reais | perfis sintéticos, um por gênero, no lugar do histórico coletivo |
| produto cartesiano (10 produtos) | negativos balanceados, porque o catálogo tem ~190 filmes |

Os perfis sintéticos existem porque a v1 não tem outros usuários. Cada perfil “assistiu” os filmes mais bem avaliados de um gênero. Isso ensina a rede o mesmo padrão do gabarito: um vetor de gosto parecido com ficção científica deve receber nota alta em outros filmes de ficção científica. Os filmes parecidos que você **não** escolheu não entram como negativo, senão a rede aprenderia a punir justamente o que deveria recomendar. A sua seleção entra como mais um perfil, só com positivos e com negativos de gêneros distantes.

Os filmes escolhidos saem do ranking final.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar (em geral `http://localhost:5173`).

```bash
npm test          # testes do encoder e do motor TensorFlow.js
npm run typecheck
npm run build     # saída em dist/
npm run preview
```

## O que a interface faz

1. Grade pesquisável e filtrável por gênero. Dá para marcar de 3 a 5 filmes (anel vermelho e selo de confirmação).
2. A barra inferior mostra `3/5 selecionados`. **Gerar Recomendações** também dispara com **Enter** a partir de 3 filmes, desde que o foco não esteja no campo de busca.
3. Enquanto a rede treina, um painel mostra época, loss e acurácia. O TensorFlow.js está só no Worker.
4. A sessão traz o filme nº 1 em destaque, a fileira **Top Recomendações para Você** e fileiras dos gêneros e do clima mais fortes no seu vetor.
5. O modal explica qual favorito mais influenciou a nota (cosseno no mesmo espaço de features) e quais gêneros e climas coincidiram.
6. Dá para editar a seleção ou adicionar uma recomendação aos favoritos e treinar de novo.
7. O painel **Detalhes do Modelo (TensorFlow.js)** mostra épocas, loss final, tamanho do vetor, tempo de inferência e a curva de loss.

O catálogo tem cerca de 190 filmes reais (título em português e original, ano, gêneros, nota, duração, direção, clima e sinopse curta). Os pôsteres apontam para arquivos de imagem verificados. Se algum endereço falhar no navegador, o card troca para um pôster tipográfico — nenhum ícone de imagem quebrada.

## Pipeline

```text
filmes escolhidos
    → vetores (gênero, clima, ano, nota)
    → média = vetor de gosto
    → exemplos [gosto | filme] com rótulo 0/1
    → tf.sequential no Web Worker
    → score de cada filme não escolhido
    → ranking + explicação
```

O código fica separado em:

- `src/lib/features.ts` — normalização, multi-hot e vetor de preferência
- `src/lib/engine.ts` — dataset, `tf.sequential`, treino e inferência
- `src/workers/recommendationWorker.ts` — ponte do Worker
- `src/lib/explain.ts` — filme de origem da recomendação e features em comum
- `src/components/` — interface

`node scripts/resolve-posters.mjs` reconsulta os pôsteres a partir de `scripts/seed-movies.mjs` e regrava `src/data/movies.json`.

## Cloudflare Pages

Build estático, sem servidor:

- comando de build: `npm run build`
- diretório de saída: `dist`
- SPA: `public/_redirects` (`/* /index.html 200`) vai junto para o `dist`

Não é preciso variável de ambiente.
