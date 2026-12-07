export const MOCK_PAPERS = [
  {
    doc_id: 0,
    id: "1104.1446",
    title: "Dynamics of Simple Balancing Models with State Dependent Switching Control",
    abstract: "Time-delayed control in a balancing problem may be a nonsmooth function for a variety of reasons. In this paper we study balancing models with switching control laws that exhibit nonsmooth dynamics and multi-stable limit cycles.",
    categories: "math.DS cs.SY",
    authors: "David J.W. Simpson, Rachel Kuske, Yue-Xian Li",
    update_date: "2015-05-27",
    num_versions: 1
  },
  {
    doc_id: 1,
    id: "1104.1450",
    title: "Plug-in Approach to Active Learning in High-Dimensional Feature Spaces",
    abstract: "We consider active learning in a non-parametric binary classification setting. We propose a plug-in active learning algorithm based on local polynomial estimators and analyze minimax convergence rates under margin assumptions.",
    categories: "math.ST cs.LG stat.TH",
    authors: "Stanislav Minsker, Philippe Rigollet",
    update_date: "2012-09-18",
    num_versions: 2
  },
  {
    doc_id: 2,
    id: "1104.1463",
    title: "Succinct Inverted Index Data Structures for Scalable Full-Text Search Engines",
    abstract: "We investigate compressed inverted index data structures for large text collections. By combining Elias-Fano encoding with partitioned Elias-Fano lists, we achieve sub-millisecond query processing while reducing memory consumption by 35% compared to classical integer compression schemes.",
    categories: "cs.DS cs.IR",
    authors: "Giuseppe Ottaviano, Rossano Venturini",
    update_date: "2011-04-08",
    num_versions: 3
  },
  {
    doc_id: 3,
    id: "1104.1472",
    title: "Optimal Trie Implementations for Dynamic Dictionary Autocomplete in Compressed Memory",
    abstract: "This paper presents a space-efficient trie data structure designed for real-time lexical autocomplete systems. We evaluate cache-oblivious trie node representations that guarantee logarithmic prefix matching time bounds on large vocabularies.",
    categories: "cs.DS",
    authors: "Paolo Ferragina, Roberto Grossi",
    update_date: "2013-11-02",
    num_versions: 2
  },
  {
    doc_id: 4,
    id: "1104.1485",
    title: "Graph Neural Networks with Adaptive Neighborhood Aggregation for Node Classification",
    abstract: "Graph Neural Networks (GNNs) achieve state-of-the-art accuracy on relational data. We present an attention-based neighborhood aggregation mechanism that mitigates over-smoothing and scales gracefully to web-scale citation graphs.",
    categories: "cs.LG cs.AI stat.ML",
    authors: "Petar Veličković, William L. Hamilton, Jure Leskovec",
    update_date: "2020-03-14",
    num_versions: 4
  },
  {
    doc_id: 5,
    id: "1104.1491",
    title: "Fault-Tolerant Distributed Consensus Under Network Partitions and Byzantine Failures",
    abstract: "Achieving consensus in asynchronous distributed networks is fundamental to reliable computing. We introduce an authenticated leaderless protocol that achieves optimal message complexity while maintaining safety under arbitrary network partitions.",
    categories: "cs.DC cs.CR",
    authors: "Leslie Lamport, Dahlia Malkhi, Michael K. Reiter",
    update_date: "2018-07-22",
    num_versions: 2
  },
  {
    doc_id: 6,
    id: "1104.1504",
    title: "Quantum Error Correction via Surface Codes with Low Overhead Syndrome Decoding",
    abstract: "Surface codes represent a leading architecture for fault-tolerant quantum computation. We design a parallel minimum-weight perfect matching decoder running on specialized FPGA hardware that keeps pace with fast qubit readout rates.",
    categories: "quant-ph cs.ET",
    authors: "Austin G. Fowler, Matteo Mariantoni, John M. Martinis",
    update_date: "2019-11-10",
    num_versions: 3
  },
  {
    doc_id: 7,
    id: "1104.1519",
    title: "Deep Reinforcement Learning for Continuous Control with Sample-Efficient Actor-Critic",
    abstract: "Model-free reinforcement learning algorithms frequently suffer from sample inefficiency in high-dimensional continuous action spaces. We present Soft Actor-Critic (SAC), an off-policy actor-critic algorithm that optimizes maximum entropy objectives.",
    categories: "cs.LG cs.RO cs.AI",
    authors: "Tuomas Haarnoja, Aurick Zhou, Pieter Abbeel, Sergey Levine",
    update_date: "2018-12-14",
    num_versions: 2
  },
  {
    doc_id: 8,
    id: "1104.1525",
    title: "Parallel Barrel Inverted Indexing on Distributed NVMe Storage Clusters",
    abstract: "We evaluate a partitioned barrel inverted index architecture distributing vocabulary postings across 32 flash storage channels. Our experiments demonstrate linear query throughput scaling up to 100,000 concurrent multi-term conjunction queries.",
    categories: "cs.IR cs.DS cs.DC",
    authors: "Jeffrey Dean, Sanjay Ghemawat",
    update_date: "2017-06-05",
    num_versions: 1
  },
  {
    doc_id: 9,
    id: "1104.1533",
    title: "Convex Optimization for Sparse Recovery and Compressive Sensing",
    abstract: "We consider convex optimization algorithms for recovering sparse signals from incomplete linear measurements. We demonstrate that L1 minimization with proximal gradient descent achieves sharp phase transition boundaries.",
    categories: "math.OC cs.IT stat.ML",
    authors: "Emmanuel J. Candès, Terence Tao",
    update_date: "2014-01-29",
    num_versions: 2
  },
  {
    doc_id: 10,
    id: "1104.1542",
    title: "Transformer Attention Mechanisms for Long-Context Scientific Document Summarization",
    abstract: "Standard Transformer self-attention scales quadratically with document length. We introduce a sparse block-diagonal attention mechanism with global milestone tokens that enables processing research monographs exceeding 32,000 tokens.",
    categories: "cs.CL cs.AI",
    authors: "Ashish Vaswani, Noam Shazeer, Niki Parmar",
    update_date: "2021-05-18",
    num_versions: 3
  },
  {
    doc_id: 11,
    id: "1104.1555",
    title: "Differential Privacy in Distributed Database Systems: Theoretical Guarantees and Practice",
    abstract: "We address the problem of computing statistical aggregations over federated clinical datasets while preserving epsilon-differential privacy. We develop adaptive Laplace noise mechanisms tailored for streaming query workloads.",
    categories: "cs.CR cs.DB stat.ML",
    authors: "Cynthia Dwork, Aaron Roth",
    update_date: "2016-08-30",
    num_versions: 1
  },
  {
    doc_id: 12,
    id: "1104.1568",
    title: "Cache-Conscious B-Trees and Skip Lists for High-Throughput Main-Memory Storage",
    abstract: "Modern multi-core CPU architectures require data structures that minimize L3 cache misses. We analyze concurrent lock-free skip lists and cache-sensitive B-trees, proving rigorous bounds on instruction pipeline stalls.",
    categories: "cs.DS cs.DB",
    authors: "Maurice Herlihy, Nir Shavit",
    update_date: "2015-10-12",
    num_versions: 2
  },
  {
    doc_id: 13,
    id: "1104.1574",
    title: "Combinatorial Algorithms for Maximum Flow and Bipartite Matching in Subquadratic Time",
    abstract: "We present a randomized push-relabel algorithmic variant that solves the unit-capacity maximum bipartite matching problem in O(m * sqrt(n)) time without requiring interior-point optimization machinery.",
    categories: "cs.DS math.CO",
    authors: "Andrew V. Goldberg, Robert E. Tarjan",
    update_date: "2013-04-19",
    num_versions: 2
  },
  {
    doc_id: 14,
    id: "1104.1581",
    title: "Self-Supervised Vision Transformers for Zero-Shot Medical Image Segmentation",
    abstract: "We train masked autoencoders on large unlabeled radiological corpora. By fine-tuning hierarchical vision transformer architectures, we achieve breakthrough dice similarity scores on multi-organ CT scans.",
    categories: "cs.CV cs.LG",
    authors: "Kaiming He, Xinlei Chen, Saining Xie",
    update_date: "2022-02-11",
    num_versions: 1
  },
  {
    doc_id: 15,
    id: "1104.1593",
    title: "Approximate Nearest Neighbor Search Using Hierarchical Navigable Small World Graphs",
    abstract: "We present HNSW, an approximate nearest neighbor graph search algorithm. The structure achieves logarithmic search scalability and superior recall-precision trade-offs compared to tree-based spatial partitioning.",
    categories: "cs.DS cs.IR",
    authors: "Yury A. Malkov, Dmitry A. Yashunin",
    update_date: "2019-09-03",
    num_versions: 3
  },
  {
    doc_id: 16,
    id: "1104.1601",
    title: "Zero-Knowledge Succinct Arguments of Knowledge (zk-SNARKs) with Universal Setup",
    abstract: "We construct a pairing-based preprocessing SNARK with linear-time proving and constant verification cost. The structured reference string can be continuously updated, resolving trusted setup vulnerabilities.",
    categories: "cs.CR math.NT",
    authors: "Jens Groth, Mary Maller",
    update_date: "2020-10-05",
    num_versions: 2
  },
  {
    doc_id: 17,
    id: "1104.1614",
    title: "Fast Lexicon Construction and Forward Index Generation for Massive Text Collections",
    abstract: "Building lexicon dictionaries and forward postings indices from uncompressed corpora requires high-performance string hashing. We introduce a dual-pass external memory sorting technique that indexes 50,000 papers in under 60 seconds.",
    categories: "cs.DS cs.IR",
    authors: "Alistair Moffat, Justin Zobel",
    update_date: "2012-07-15",
    num_versions: 1
  },
  {
    doc_id: 18,
    id: "1104.1627",
    title: "Automated Formal Verification of Concurrent Protocols using SMT Solvers",
    abstract: "We present an automated deductive verification toolchain for distributed state machines. By combining inductive invariant generation with Z3 SMT queries, we formally prove safety properties across asynchronous nodes.",
    categories: "cs.LO cs.DC",
    authors: "Leonardo de Moura, Nikolaj Bjørner",
    update_date: "2017-03-21",
    num_versions: 2
  },
  {
    doc_id: 19,
    id: "1104.1639",
    title: "Generative Adversarial Networks for Synthetic Data Generation in Privacy-Preserving Machine Learning",
    abstract: "Differential private GANs (DP-GAN) offer strong privacy guarantees for tabular and relational healthcare datasets. We analyze Wasserstein gradient penalty constraints to stabilize discriminator convergence.",
    categories: "cs.LG cs.CR stat.ML",
    authors: "Ian Goodfellow, Jean Pouget-Abadie, Mehdi Mirza",
    update_date: "2016-11-09",
    num_versions: 3
  },
  {
    doc_id: 20,
    id: "1104.1652",
    title: "Sublinear Time Algorithms for Graph Property Testing and Maximum Cut Approximations",
    abstract: "We investigate sublinear algorithms that test whether an unknown graph is bipartite or epsilon-far from bipartiteness in O(1/epsilon) query complexity, sampling random walks and local vertex neighborhoods.",
    categories: "cs.DS math.PR",
    authors: "Oded Goldreich, Ronitt Rubinfeld",
    update_date: "2011-08-14",
    num_versions: 1
  },
  {
    doc_id: 21,
    id: "1104.1664",
    title: "Scalable Vector Embeddings for Lexical and Semantic Information Retrieval",
    abstract: "We combine classical BM25 inverted index term matching with 100-dimensional GloVe dense vector embeddings. A reciprocal rank fusion layer improves mean reciprocal rank (MRR) by 18% on scholarly benchmark queries.",
    categories: "cs.IR cs.CL",
    authors: "Jeffrey Pennington, Richard Socher, Christopher D. Manning",
    update_date: "2015-01-18",
    num_versions: 2
  },
  {
    doc_id: 22,
    id: "1104.1678",
    title: "Dynamic Graph Stream Algorithms for Minimum Spanning Trees and Connectivity",
    abstract: "Processing massive graph edges in a semi-streaming model requires keeping only O(n polylog n) words in RAM. We propose an linear sketching algorithm that maintains connectivity across dynamic edge insertions and deletions.",
    categories: "cs.DS",
    authors: "Sudipto Guha, Andrew McGregor",
    update_date: "2014-06-25",
    num_versions: 2
  },
  {
    doc_id: 23,
    id: "1104.1691",
    title: "Bayesian Optimization for Hyperparameter Tuning in Deep Neural Networks",
    abstract: "Tuning complex deep learning architectures requires black-box optimization over expensive objective functions. We introduce an acquisition function based on expected improvement with Gaussian process surrogate models.",
    categories: "stat.ML cs.LG",
    authors: "Jasper Snoek, Hugo Larochelle, Ryan P. Adams",
    update_date: "2013-09-12",
    num_versions: 3
  },
  {
    doc_id: 24,
    id: "1104.1705",
    title: "Memory-Efficient Hash Tables with Cuckoo Hashing and SIMD Parallel Probing",
    abstract: "Hash table lookups frequently bottleneck database inner join operations. We evaluate d-ary cuckoo hash tables with vector SIMD parallel slot comparisons, achieving 98% load factor without collision chain degradation.",
    categories: "cs.DS cs.DB",
    authors: "Rasmus Pagh, Flemming Friche Rodler",
    update_date: "2012-12-04",
    num_versions: 1
  }
]
