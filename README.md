# BEACON — Scholarly Research Search Engine

**BEACON** (*searchEngine_beacon*) is a high-performance, **100% file-based search engine** built for **CS-250: Data Structures and Algorithms** at NUST SEECS. It indexes **55,000 arXiv research papers** (**82,122 unique terms**) without any database, combining a custom inverted index partitioned into **32 barrels**, a **Prefix Trie** for sub-millisecond autocomplete, **metadata-aware relevance ranking**, optional **GloVe semantic expansion**, non-blocking **dynamic document ingestion**, and a modern **React + KaTeX** web interface.

- **Live Web App (Vercel):** https://beacon-search-beta.vercel.app/
- **Live Backend API (Railway):** https://searchenginebeacon-production.up.railway.app
- **Full 55k Dataset Archive (Google Drive):** https://drive.google.com/file/d/1eIRGuXpJYCUTNzDfLSNB59zfk9XiyXuR/view?usp=drive_link

---

## Key Features

- **Pure File-Based Storage (Zero Databases):** Uses JSONL, TSV, plain-text postings, and 8-byte little-endian binary offset files (`doc_offsets.bin`) for $O(1)$ document retrieval.
- **32 Balanced Barrels (`indexer/barrels.py`):** Splits `inverted.txt` into 32 byte-balanced files (`barrel_00.txt`–`barrel_31.txt`) indexed by `barrel_dir.tsv`, keeping serving memory around **149–168 MB** instead of loading the entire inverted index into RAM.
- **Single & Multi-Word (`AND`) Search (`search/engine.py`):** Returns documents matching all query terms while preserving stopwords (e.g., `"data structures and algorithms"`) and failing fast when required terms are missing.
- **Frequency, Position & Metadata Ranking (`search/ranking.py`):** Ranks papers using sublinear log-TF (with `3x` title weighting), IDF, title bonus, early abstract position bonus, and 3 metadata signals (`update_date` recency, `num_versions`, and `categories`), plus `relevance` / `newest` / `oldest` sorting.
- **Sub-Millisecond Trie Autocomplete (`search/trie.py`, `search/autocomplete.py`):** Character-by-character Prefix Trie caching top-10 highest-frequency words on every node, supporting Unicode accent normalization (`"Schrö"` $\rightarrow$ `"schrodinger"`) and multi-word prefix completion (`"quantum comp"`).
- **Optional Semantic Expansion (`search/semantic.py`):** Supports pre-trained 50-dimensional GloVe vectors (`data/glove/glove.6B.50d.txt`) with L2-normalized cosine similarity (`matrix @ matrix[i]`). Runs gracefully with semantic expansion off when the external GloVe file is not present.
- **Non-Blocking Dynamic Document Addition (`indexer/delta.py`):** Supports adding new papers live via **manual form entry**, **`.json` / `.jsonl`**, or **`.txt`** upload into `data/index/delta/` using atomic file writes and copy-on-write `DeltaSnapshot` swaps so concurrent searches never block.
- **BEACON Classic Frontend (`frontend/`):** Responsive React 19 + Tailwind CSS v4 interface with inline **LaTeX math rendering (KaTeX)**, LaTeX text-accent decoding, query token highlighting, pagination, and direct external redirects to original `arxiv.org` papers and PDFs.

---

## Architecture Overview

```text
+-----------------------------------------------------------------------------+
|                      Frontend (React 19 + Vite + KaTeX)                     |
|   Home.jsx  |  SearchResults.jsx  |  UploadDocuments.jsx  |  SearchBar.jsx  |
+--------------------------------------+--------------------------------------+
                                       | HTTP JSON (GET / POST)
                                       v
+-----------------------------------------------------------------------------+
|               Backend API (api/server.py — ThreadingHTTPServer)             |
|   /api/health  /api/stats  /api/autocomplete  /api/search  /api/documents   |
+-----------+--------------------------+--------------------------+-----------+
            |                          |                          |
            v                          v                          v
+--------------------+   +-------------------------+   +----------------------+
| AutocompleteEngine |   |      SearchEngine       |   |      DeltaStore      |
|    (PrefixTrie)    |   | ranking.py + semantic.py|   |  Atomic DeltaSnapshot|
+--------------------+   +------------+------------+   +----------+-----------+
                                      |                           |
                                      v                           |
                         +-------------------------+              |
                         |       IndexReader       | <------------+
                         +------------+------------+
                                      | O(1) seek + selective barrel read
                                      v
+-----------------------------------------------------------------------------+
|                    File-Based Index Store (data/index/)                     |
|  docs.jsonl + doc_offsets.bin   |   lexicon.tsv   |   barrel_dir.tsv        |
|  forward.jsonl                  |   inverted.txt  |   barrels/barrel_00..31 |
+-----------------------------------------------------------------------------+
```

---

## Project Structure

```text
searchEngine_beacon/
├── api/
│   └── server.py              # Zero-dependency HTTP server + 55k dataset auto-bootstrap
├── common/
│   └── tokenizer.py           # Accent stripping (NFKD), math filtering, regex tokenization
├── indexer/
│   ├── parser.py              # Streaming JSONL reader, docs.jsonl & doc_offsets.bin builder
│   ├── lexicon.py             # Document frequency counter & sorted word_id lexicon.tsv
│   ├── forward.py             # Forward index ([word_id, tf_title, tf_abs, first_pos])
│   ├── inverted.py            # Inverted postings builder & line parser
│   ├── barrels.py             # 32-barrel partitioner, barrel_dir.tsv, selective seek reader
│   ├── build_index.py         # Full 5-stage offline index builder CLI
│   ├── delta.py               # File-based non-blocking DeltaStore for live uploads
│   └── index_reader.py        # Unified reader combining base barrels + DeltaStore
├── search/
│   ├── trie.py                # Frequency-ranked PrefixTrie with top-10 node caching
│   ├── autocomplete.py        # Thread-safe multi-word & accent-aware autocomplete engine
│   ├── ranking.py             # IDF, TF, title, position, and metadata scoring formulas
│   ├── semantic.py            # NumPy cosine-similarity expansion over GloVe 50d vectors
│   └── engine.py              # Multi-word AND search, sorting, snippets & URL resolution
├── frontend/                  # React 19 + Vite + Tailwind v4 + KaTeX UI ("BEACON Classic")
├── data/
│   ├── sample/sample_200.jsonl# 200-paper sample dataset included for fast offline tests
│   ├── raw/                   # Place or auto-download arxiv_subset.json here (gitignored)
│   ├── index/                 # Generated index files + delta/ directory (gitignored)
│   └── glove/                 # Optional glove.6B.50d.txt embeddings (gitignored)
├── docs/
│   └── benchmark_results.txt  # Recorded 55k local benchmark results (with GloVe enabled)
├── tests/
│   ├── test_integration.py    # End-to-end API, concurrency, delta, snippet & download tests
│   ├── test_barrels.py        # Verifies all words in inverted.txt round-trip via barrels
│   ├── test_index_reader.py   # Verifies IndexReader lookup, postings, and document reads
│   ├── test_search.py         # Sanity search checks on single, multi-word, empty queries
│   ├── test_semantic.py       # Semantic similarity & query expansion test
│   └── benchmark.py           # Latency, autocomplete, and RAM benchmark harness
├── make_sample.py             # Creates data/sample/sample_200.jsonl from raw dataset
├── Procfile                   # Cloud startup command (web: python -m api.server)
├── render.yaml                # Render deployment blueprint
└── requirements.txt           # Python dependencies (numpy>=1.26.0)
```

---

## Getting Started (Local Setup)

### Prerequisites
- **Python 3.10+** (`numpy>=1.26.0` for optional semantic search; core engine uses standard library only)
- **Node.js 20+** and **npm** (for the React frontend)

### 1. Clone and Install Dependencies
```bash
git clone https://github.com/Sarah-Shahid/searchEngine_beacon.git
cd searchEngine_beacon
pip install -r requirements.txt
```

### 2. Start the Backend API
```bash
python -m api.server
```
On first startup, if `data/index/lexicon.tsv` does not exist yet:
- `api/server.py` automatically downloads and extracts `arxiv_subset.zip` (`55,000` records) into `data/raw/arxiv_subset.json` and builds the full index (~1 minute), falling back to `data/sample/sample_200.jsonl` if offline.
- To build manually instead:
  ```bash
  # Using the 200-paper sample dataset:
  python -m indexer.build_index data/sample/sample_200.jsonl

  # Or using the full 55,000-paper dataset:
  python -m indexer.build_index data/raw/arxiv_subset.json
  ```
- *(Optional)* To enable semantic search locally, download `glove.6B.50d.txt` into `data/glove/glove.6B.50d.txt`.

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 in your browser. By default, requests target `http://localhost:8000` (configure `VITE_API_BASE_URL` in `frontend/.env` to point elsewhere).

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Liveness check (`status`, `vocab_size`, `total_papers`, `semantic_enabled`). |
| `GET` | `/api/stats` | Corpus stats (`total_papers`, `base_papers`, `delta_papers`, `vocab_size`, `took_ms`). |
| `GET` | `/api/autocomplete?prefix=<q>&limit=6` | Frequency-ranked prefix completions (`limit` `1`–`50`). |
| `GET` | `/api/search?q=<query>&page=1&page_size=10&sort=relevance` | Multi-word `AND` search (`sort`: `relevance`, `newest`, `oldest`; `page_size` `1`–`100`). |
| `GET` | `/api/documents?limit=25` | Lists recently uploaded dynamic (`delta`) documents. |
| `GET` | `/api/documents/<id>` | Fetch metadata for a paper by numeric `doc_id` or external arXiv ID. |
| `GET` | `/api/documents/<id>/source` | Redirects (`302`) to original paper URL or serves plain text for custom uploads. |
| `POST` | `/api/documents` | Dynamically index a single paper JSON payload (`title`, `abstract`, optional metadata). |
| `POST` | `/api/documents/upload` | Multipart file upload (`.json`, `.jsonl`, or `.txt`, up to `20 MB`). |

---

## Running Tests & Benchmarks

```bash
# End-to-end integration tests (bugs, delta persistence, concurrency, HTTP API, auto-download)
python -m pytest tests/test_integration.py -v

# Core index & barrel verification
python -m tests.test_barrels
python -m tests.test_index_reader
python -m tests.test_search

# Full 55k performance & memory benchmark
python -m tests.benchmark
```

### Observed 55,000-Paper Benchmarks (Local)
- **Dataset:** `55,000` papers indexed, `82,122` unique terms, median `129` words/paper.
- **Query Speed (without GloVe):** 1-word avg `77.7–275.8 ms` (limit `< 500 ms`); 2–5 word avg `12.3–737.1 ms` (limit `< 1500 ms`).
- **Query Speed (with GloVe 50d in `docs/benchmark_results.txt`):** 1-word avg `40.1–100.3 ms`; 2–5 word avg `18.6–314.8 ms`.
- **Autocomplete:** `0.00–0.01 ms` avg (`0.02 ms` max; limit `< 100 ms`).
- **Serving RAM:** `149 MB` (without GloVe) / `168 MB` (with GloVe; limit `<= 2048 MB`).

---

## Configuration & Deployment

| Environment Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8000` | HTTP server port (set automatically by Railway / Render). |
| `BEACON_HOST` | `127.0.0.1` (`0.0.0.0` when `PORT` set) | Bind interface for `api/server.py`. |
| `BEACON_CORS_ORIGINS` | `*` | Allowed origin(s) for `Access-Control-Allow-Origin`. |
| `BEACON_INDEX_DIR` | `data/index` | Directory where index files and `delta/` live. |
| `BEACON_DATASET_PATH` | *(unset)* | Explicit local dataset JSON/JSONL path override. |
| `BEACON_DATASET_URL` | Google Drive 55k URL | Zip/JSON dataset URL downloaded if `data/raw/arxiv_subset.json` is missing. |
| `BEACON_AUTO_DOWNLOAD` | `1` | Set to `0` to disable automatic dataset download on startup. |
| `BEACON_FORCE_REBUILD` | `0` | Set to `1` to force rebuilding the index even if `lexicon.tsv` exists. |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Frontend environment variable pointing to the backend API URL. |
