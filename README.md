# Samuel Flix

[![Live demo](https://img.shields.io/badge/demo-samuel--flix.pages.dev-E50914?style=for-the-badge)](https://samuel-flix.pages.dev)
[![React](https://img.shields.io/badge/React-18-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.22-FF6F00?style=flat-square&logo=tensorflow&logoColor=white)](https://www.tensorflow.org/js)

A Netflix-style movie recommender that runs **entirely in the browser**. Pick 3 to 5 films you love. A TensorFlow.js network trains inside a Web Worker and builds a session just for you: a hero, carousels, and a plain explanation of why each title showed up.

No backend. No API key. No vector database.

**[Open the live demo](https://samuel-flix.pages.dev)** · UI in Brazilian Portuguese and English (`PT` / `EN` in the header, saved in `localStorage`). Portuguese is the default for every browser that is not already in English.

Portfolio project for Samuel’s postgraduate course in **Applied AI Engineering at UniPDS**.

## What you can do

- Browse about 190 real films, search, and filter by genre.
- Select 3 to 5 favorites. Chosen cards get a red ring and a check. Press **Enter** or **Generate Recommendations**.
- Watch epochs, loss, and accuracy while the network trains off the main thread.
- Land on a hero for the top match, then scroll rows for your top picks, your strongest genres, and your strongest mood.
- Open any recommendation to see the match, the synopsis, the director, the keywords, which favorite influenced it most, and which features lined up.
- Add a recommendation to your favorites (up to 5) and train again.
- Open **Model Details (TensorFlow.js)** for epochs, final loss, vector size, inference time, and the loss curve.
- Switch the whole interface between **PT** and **EN**. Titles, genres, synopses, reasons, and empty states follow the language. The model itself does not.

If a poster URL fails, the card falls back to a typographic poster. A broken-image icon never stays on screen.

## How it connects to UniPDS

The architecture follows the course answer key [`exemplo-01-ecommerce-recomendations-z`](https://github.com/unipds-engenharia-de-ia-aplicada/engenharia-de-software-com-ia-aplicada/tree/main/modulo01-fundamentos-de-ia-e-llms-para-programadores/exemplo-01-ecommerce-recomendations-z) (parte 05), from the module *Fundamentos de IA e LLMs para Programadores* — the class on building a recommendation system with a neural network in the browser.

What stayed the same:

- Training runs in a **Web Worker**, so the page does not freeze.
- The model is `tf.sequential`: **128 → 64 → 32 → 1 (sigmoid)**.
- Optimizer **Adam (lr 0.01)**, loss **binaryCrossentropy**, accuracy metric.
- Each item is a numeric vector. Continuous values use `(value - min) / (max - min)`, and each feature group is scaled by a weight, as in the answer key (category 0.4, color 0.3, price 0.2, age 0.1).
- The taste vector is the **mean** of the chosen items — the same job as `encodeUser` once a person has a history.
- Each training example is `[taste vector | item vector]`, labeled **1 = matched** and **0 = did not**.
- Recommendations are a batched `predict`, sorted by the sigmoid score.

What changed for movies, still with no server:

| Course example (e-commerce) | Samuel Flix |
| --- | --- |
| category (one-hot, 0.4) | genres (multi-hot, 0.4) |
| color (one-hot, 0.3) | mood / keywords (multi-hot, 0.3) |
| normalized price (0.2) | normalized release year (0.2) |
| average buyer age (0.1) | normalized rating (0.1) |
| `users.json` with real purchases | one synthetic profile per genre |
| Cartesian product (10 products) | balanced negatives, because the catalog has ~190 films |

The synthetic profiles exist because v1 has no other users. Each profile “watched” the highest-rated films in one genre. That teaches the same pattern as the answer key: a taste vector close to science fiction should score other science-fiction films highly. Films you did **not** pick are not labeled 0, or the network would punish the very titles it should recommend. Your selection is one more profile, with positives and with negatives drawn from distant genres. Picked films are removed from the final ranking.

The on-screen percentage mixes the sigmoid (65%) with cosine similarity to the taste vector (35%). On a catalog that separates cleanly by genre, the sigmoid saturates at 1 and every hit would read 99%. The raw network score stays in the movie dialog.

## Architecture

```mermaid
flowchart TD
  picks["3 to 5 favorite movies"] --> encode["Feature encoder"]
  catalog["Local catalog JSON"] --> encode
  encode --> taste["Taste vector = mean of the picks"]
  encode --> vectors["One vector per movie"]
  taste --> pairs["Examples: taste concatenated with movie"]
  vectors --> pairs
  cohort["Synthetic genre profiles"] --> pairs
  pairs --> worker["Web Worker"]
  worker --> net["tf.sequential 128 to 64 to 32 to 1 sigmoid"]
  net --> scores["predict on every movie you did not pick"]
  scores --> rank["Sort by score, then rating"]
  rank --> ui["Hero, carousels, and explanation"]
```

```text
chosen films
  → vectors (genre 0.4, mood 0.3, year 0.2, rating 0.1)
  → mean = taste vector
  → examples [taste | film] labeled 0 or 1
  → tf.sequential inside a Web Worker
  → score for every film you did not pick
  → ranking + explanation
```

### Feature vector

The closed vocabulary lives in `src/lib/taxonomy.ts`: 11 genres and 40 moods. Layout of one movie vector:

```text
[ year * 0.2, rating * 0.1, genre multi-hot * 0.4, keyword multi-hot * 0.3 ]
```

An active genre or keyword takes the **full** group weight, not a share of it. Science fiction is always `0.4` on that coordinate when the film has the genre. The model input is the taste vector concatenated with the movie vector (106 numbers: 53 + 53).

### Explainability

The rank comes from the network. The “why” does not. `src/lib/explain.ts` compares the same feature vectors with cosine similarity:

- The favorite with the highest cosine is the main influence.
- Shared genres and shared keywords become badges.
- A release year within 8 years, or a rating within 0.6, becomes a reason too.

Those reasons are structured codes. The interface translates them when you switch language, without training again. Genre and keyword **ids** stay in Portuguese inside the model. Only the labels change.

## Project layout

| Path | Role |
| --- | --- |
| `src/lib/features.ts` | Normalization, multi-hot, taste vector |
| `src/lib/engine.ts` | Cohort, `tf.sequential`, training, inference |
| `src/workers/recommendationWorker.ts` | Worker bridge |
| `src/lib/explain.ts` | Influence and matched features |
| `src/i18n/` | `pt-BR` / `en` copy, labels, language toggle |
| `src/data/movies.json` | Catalog metadata and verified posters |
| `src/data/synopsis.en.ts` | English synopses, merged onto each film |
| `src/components/` | Netflix-style interface |

TensorFlow.js is imported only inside the worker, so the main bundle stays small.

`node scripts/resolve-posters.mjs` refreshes poster URLs from `scripts/seed-movies.mjs` and rewrites `src/data/movies.json`. English synopses live beside that file and are attached when the app loads.

## Run it locally

```bash
npm install
npm run dev
```

Vite prints the local URL, usually `http://localhost:5173`.

```bash
npm test          # encoder, catalog, language, and the TensorFlow.js engine
npm run typecheck
npm run build     # output in dist/
npm run preview
```

## Cloudflare Pages

Static build, no server:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| SPA fallback | `public/_redirects` (`/* /index.html 200`), copied into `dist` |

No environment variables. The live site is [samuel-flix.pages.dev](https://samuel-flix.pages.dev).
