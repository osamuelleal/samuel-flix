import type { Locale } from './locale'

export interface Messages {
  metaDescription: string
  searchLabel: string
  searchPlaceholder: string
  language: string
  clear: string
  editPicks: string
  trainError: string
  maxPicks: string
  footer: string
  step: string
  catalogHeading: string
  catalogIntro: string
  emptySearch: string
  allGenres: string
  selectedCount: (count: number, max: number) => string
  clearSelection: string
  pickHint: (min: number, max: number) => string
  removeMovie: (title: string) => string
  enterAlso: string
  remaining: (count: number) => string
  generate: string
  learning: string
  learningBody: string
  epochProgress: (epoch: number, total: number) => string
  accuracy: string
  cancel: string
  topPick: string
  bestFilter: string
  match: (percent: number) => string
  seeDetails: string
  directedBy: (name: string) => string
  emptyFilter: string
  becauseYouPicked: string
  filtering: string
  topRow: string
  becauseGenre: (genre: string) => string
  vibeRow: (keyword: string) => string
  scrollLeft: (title: string) => string
  scrollRight: (title: string) => string
  modelDetails: string
  modelBlurb: (architecture: string, optimizer: string, loss: string) => string
  epochs: string
  finalLoss: string
  finalAccuracy: string
  featureVector: string
  inference: string
  samples: string
  backend: string
  loss: string
  lossByEpoch: string
  lossCurve: string
  close: string
  rating: string
  direction: string
  keywords: string
  why: string
  primaryInfluence: (title: string, percent: number) => string
  overlap: (percent: number) => string
  matchedGenres: (genres: string) => string
  matchedKeywords: (keywords: string) => string
  alreadyFavorite: string
  favoriteLimit: string
  addFavorite: string
  posterAlt: (title: string) => string
  sharedGenres: (genres: string) => string
  similarMood: (keywords: string) => string
  closestTo: (title: string) => string
  sameEra: string
  nearEra: (years: number) => string
  similarRating: string
  learnedTaste: string
}

export const messages: Record<Locale, Messages> = {
  'pt-BR': {
    metaDescription:
      'Samuel Flix — recomendações de filmes com uma rede neural TensorFlow.js treinada no seu navegador.',
    searchLabel: 'Buscar filmes',
    searchPlaceholder: 'Buscar título, diretor, clima...',
    language: 'Idioma',
    clear: 'Limpar',
    editPicks: 'Editar escolhas',
    trainError: 'Não foi possível treinar o modelo neste navegador. Tente de novo.',
    maxPicks: 'Você pode escolher no máximo 5 filmes.',
    footer: 'Samuel Flix · portfólio de Engenharia de IA Aplicada (UniPDS) · TensorFlow.js 100% no navegador',
    step: 'Passo 1',
    catalogHeading: 'Quais filmes você ama?',
    catalogIntro:
      'Escolha de 3 a 5 favoritos. O Samuel Flix treina uma rede neural TensorFlow.js no seu navegador e monta uma sessão só sua — sem servidor e sem chave de API.',
    emptySearch: 'Nenhum filme encontrado para essa busca.',
    allGenres: 'Todos',
    selectedCount: (count, max) => `${count}/${max} selecionados`,
    clearSelection: 'Limpar seleção',
    pickHint: (min, max) => `Escolha de ${min} a ${max} filmes que você ama.`,
    removeMovie: (title) => `Remover ${title}`,
    enterAlso: 'Enter também gera',
    remaining: (count) => (count === 1 ? 'Falta 1' : `Faltam ${count}`),
    generate: 'Gerar Recomendações',
    learning: 'Aprendendo o seu gosto',
    learningBody:
      'A rede neural TensorFlow.js treina dentro de um Web Worker. A interface continua livre enquanto as épocas avançam.',
    epochProgress: (epoch, total) => `Época ${epoch} de ${total}`,
    accuracy: 'acurácia',
    cancel: 'Cancelar',
    topPick: 'Recomendação nº 1',
    bestFilter: 'Melhor resultado do filtro',
    match: (percent) => `${percent}% relevante`,
    seeDetails: 'Ver detalhes',
    directedBy: (name) => `Direção de ${name}`,
    emptyFilter: 'Nenhum filme encontrado para esse filtro.',
    becauseYouPicked: 'Porque você escolheu',
    filtering: 'Filtrando recomendações',
    topRow: 'Top Recomendações para Você',
    becauseGenre: (genre) => `Porque você curte ${genre}`,
    vibeRow: (keyword) => `Clima de ${keyword}`,
    scrollLeft: (title) => `Rolar ${title} para a esquerda`,
    scrollRight: (title) => `Rolar ${title} para a direita`,
    modelDetails: 'Detalhes do Modelo (TensorFlow.js)',
    modelBlurb: (architecture, optimizer, loss) =>
      `Arquitetura ${architecture}, otimizador ${optimizer}, perda ${loss}. Cada exemplo é a concatenação do vetor de gosto com o vetor do filme. A saída sigmoid é a chance de aquele filme combinar com a seleção — calculada aqui no navegador, sem servidor.`,
    epochs: 'Épocas',
    finalLoss: 'Loss final',
    finalAccuracy: 'Acurácia final',
    featureVector: 'Vetor de features',
    inference: 'Inferência',
    samples: 'Amostras',
    backend: 'Backend',
    loss: 'Perda',
    lossByEpoch: 'Loss por época',
    lossCurve: 'Curva de loss por época',
    close: 'Fechar',
    rating: 'Nota',
    direction: 'Direção',
    keywords: 'Palavras-chave',
    why: 'Por que recomendamos',
    primaryInfluence: (title, percent) =>
      `O favorito que mais influenciou esta nota foi ${title} (similaridade ${percent}% no espaço de features).`,
    overlap: (percent) => `${percent}% de sobreposição`,
    matchedGenres: (genres) => `Gêneros que bateram: ${genres}.`,
    matchedKeywords: (keywords) => `Climas que bateram: ${keywords}.`,
    alreadyFavorite: 'Já está nos favoritos',
    favoriteLimit: 'Limite de 5 favoritos',
    addFavorite: 'Adicionar aos favoritos',
    posterAlt: (title) => `Pôster de ${title}`,
    sharedGenres: (genres) => `Gêneros em comum: ${genres}`,
    similarMood: (keywords) => `Clima parecido: ${keywords}`,
    closestTo: (title) => `Mais próximo de ${title}`,
    sameEra: 'Mesma época de lançamento',
    nearEra: (years) => `Época próxima (${years} anos)`,
    similarRating: 'Nota parecida com a dos seus favoritos',
    learnedTaste: 'Compatível com o vetor de gosto aprendido pela rede',
  },
  en: {
    metaDescription:
      'Samuel Flix — movie recommendations from a TensorFlow.js neural network trained in your browser.',
    searchLabel: 'Search movies',
    searchPlaceholder: 'Search title, director, mood...',
    language: 'Language',
    clear: 'Clear',
    editPicks: 'Edit picks',
    trainError: "Couldn't train the model in this browser. Try again.",
    maxPicks: 'You can pick at most 5 movies.',
    footer: 'Samuel Flix · Applied AI Engineering portfolio (UniPDS) · TensorFlow.js, 100% in the browser',
    step: 'Step 1',
    catalogHeading: 'Which movies do you love?',
    catalogIntro:
      'Pick 3 to 5 favorites. Samuel Flix trains a TensorFlow.js neural network in your browser and builds a session just for you — no server and no API key.',
    emptySearch: 'No movies match that search.',
    allGenres: 'All',
    selectedCount: (count, max) => `${count}/${max} selected`,
    clearSelection: 'Clear selection',
    pickHint: (min, max) => `Pick ${min} to ${max} movies you love.`,
    removeMovie: (title) => `Remove ${title}`,
    enterAlso: 'Enter also generates',
    remaining: (count) => (count === 1 ? '1 more to go' : `${count} more to go`),
    generate: 'Generate Recommendations',
    learning: 'Learning your taste',
    learningBody:
      'The TensorFlow.js network trains inside a Web Worker. The interface stays free while the epochs run.',
    epochProgress: (epoch, total) => `Epoch ${epoch} of ${total}`,
    accuracy: 'accuracy',
    cancel: 'Cancel',
    topPick: 'Top recommendation',
    bestFilter: 'Best match for this filter',
    match: (percent) => `${percent}% match`,
    seeDetails: 'See details',
    directedBy: (name) => `Directed by ${name}`,
    emptyFilter: 'No movies match this filter.',
    becauseYouPicked: 'Because you picked',
    filtering: 'Filtering recommendations',
    topRow: 'Top Picks for You',
    becauseGenre: (genre) => `Because you like ${genre}`,
    vibeRow: (keyword) => `${keyword} mood`,
    scrollLeft: (title) => `Scroll ${title} left`,
    scrollRight: (title) => `Scroll ${title} right`,
    modelDetails: 'Model Details (TensorFlow.js)',
    modelBlurb: (architecture, optimizer, loss) =>
      `Architecture ${architecture}, optimizer ${optimizer}, loss ${loss}. Each example concatenates the taste vector with the movie vector. The sigmoid output is how likely that movie fits your picks — computed here in the browser, with no server.`,
    epochs: 'Epochs',
    finalLoss: 'Final loss',
    finalAccuracy: 'Final accuracy',
    featureVector: 'Feature vector',
    inference: 'Inference',
    samples: 'Samples',
    backend: 'Backend',
    loss: 'Loss',
    lossByEpoch: 'Loss by epoch',
    lossCurve: 'Loss curve by epoch',
    close: 'Close',
    rating: 'Rating',
    direction: 'Directed by',
    keywords: 'Keywords',
    why: 'Why we recommend this',
    primaryInfluence: (title, percent) =>
      `The favorite that most influenced this score was ${title} (${percent}% similarity in feature space).`,
    overlap: (percent) => `${percent}% overlap`,
    matchedGenres: (genres) => `Matching genres: ${genres}.`,
    matchedKeywords: (keywords) => `Matching moods: ${keywords}.`,
    alreadyFavorite: 'Already in your favorites',
    favoriteLimit: '5-favorite limit',
    addFavorite: 'Add to favorites',
    posterAlt: (title) => `Poster for ${title}`,
    sharedGenres: (genres) => `Shared genres: ${genres}`,
    similarMood: (keywords) => `Similar mood: ${keywords}`,
    closestTo: (title) => `Closest to ${title}`,
    sameEra: 'Same release era',
    nearEra: (years) => `Close in time (${years} years)`,
    similarRating: 'Rating close to your favorites',
    learnedTaste: 'Fits the taste vector the network learned',
  },
}
