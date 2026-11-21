/**
 * Mock Autocomplete Adapter conforming to:
 * GET /api/autocomplete?prefix={text}
 * Response: {"prefix": "alg", "suggestions": ["algorithm", "algorithms", "algebra"], "took_ms": 2}
 */

const LEXICON = [
  'active learning',
  'algebra',
  'algorithm',
  'algorithms',
  'algorithmic complexity',
  'approximate nearest neighbor',
  'arbitrary partitions',
  'artificial intelligence',
  'attention mechanism',
  'autoencoder',
  'automated verification',
  'balancing models',
  'barrel indexing',
  'bayesian optimization',
  'beam forming',
  'bipartite matching',
  'block-diagonal',
  'bm25 ranking',
  'byzantine fault tolerance',
  'cache-conscious',
  'classification',
  'clustering',
  'combinatorial algorithms',
  'compressive sensing',
  'consensus protocol',
  'continuous control',
  'convex optimization',
  'cuckoo hashing',
  'data structures',
  'database systems',
  'deep learning',
  'delta inverted index',
  'differential privacy',
  'distributed consensus',
  'dynamic dictionary',
  'elias-fano encoding',
  'entropy objective',
  'external memory sorting',
  'fault-tolerant computing',
  'forward index',
  'fourier transform',
  'gaussian process',
  'generative adversarial networks',
  'glove vector embeddings',
  'gradient descent',
  'graph neural networks',
  'hash tables',
  'hierarchical small world',
  'hnsw graph',
  'hyperparameter tuning',
  'inductive invariant',
  'information retrieval',
  'inverted index',
  'lexical prefix',
  'lexicon dictionary',
  'linear sketching',
  'lock-free skip lists',
  'machine learning',
  'maximum bipartite matching',
  'masked autoencoders',
  'minimax convergence',
  'multi-stable cycles',
  'natural language processing',
  'neural networks',
  'non-blocking delta',
  'node classification',
  'optimal trie',
  'over-smoothing',
  'parallel barrels',
  'partitioned elias-fano',
  'postings lists',
  'prefix trie',
  'privacy-preserving',
  'proximal gradient',
  'quantum computation',
  'quantum error correction',
  'qubit readout',
  'ranking engine',
  'reciprocal rank fusion',
  'reinforcement learning',
  'relational data',
  'sample-efficient actor-critic',
  'scalable vector embeddings',
  'search engine',
  'semantic retrieval',
  'skip lists',
  'smt solvers',
  'soft actor-critic',
  'sparse recovery',
  'statistical learning',
  'sublinear algorithms',
  'surface codes',
  'tf-idf ranking',
  'time-delayed control',
  'transformer attention',
  'trie autocomplete',
  'vector similarity',
  'vision transformers',
  'wasserstein penalty',
  'zero-knowledge snarks',
  'zero-shot segmentation'
]

export async function mockAutocomplete(prefix = '') {
  const startTime = performance.now()
  const cleanPrefix = (prefix || '').trim().toLowerCase()

  if (!cleanPrefix) {
    return {
      prefix: '',
      suggestions: [],
      took_ms: 0,
    }
  }

  // Artificial sub-10ms latency for trie simulation
  await new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * 8) + 2))

  const matches = LEXICON.filter((word) =>
    word.toLowerCase().startsWith(cleanPrefix) ||
    word.toLowerCase().includes(` ${cleanPrefix}`)
  ).slice(0, 6)

  const tookMs = Math.max(1, Math.round(performance.now() - startTime))

  return {
    prefix: cleanPrefix,
    suggestions: matches,
    took_ms: tookMs,
  }
}
