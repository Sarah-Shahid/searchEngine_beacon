# BEACON — Scholarly Research Search Engine

A fast, **100% file-based search engine** built for **CS-250: Data Structures and Algorithms** (NUST SEECS). BEACON indexes **55,000 arXiv research papers** (**82,122 unique terms**) using custom inverted-index barrels, a Prefix Trie for sub-millisecond autocomplete, metadata-aware ranking, and a React + KaTeX web interface — with zero databases.

- **Live Web App:** https://beacon-search-beta.vercel.app/
- **Dataset (55,000 papers):** https://drive.google.com/file/d/1eIRGuXpJYCUTNzDfLSNB59zfk9XiyXuR/view?usp=drive_link

---

## Key Features

- **File-Based Indexing (No Databases):** Uses JSONL, TSV, and 8-byte binary offset files (`doc_offsets.bin`) for $O(1)$ paper retrieval.
- **32 Balanced Barrels:** Splits the inverted index into 32 byte-balanced files (`barrel_00.txt`–`barrel_31.txt`) indexed via `barrel_dir.tsv`, keeping serving memory around **149–168 MB**.
- **Single & Multi-Word (`AND`) Search:** Matches all query terms across titles and abstracts, returning results ranked by sublinear TF-IDF, title/position boosts, and paper metadata (`update_date`, `num_versions`, `categories`), with sorting by Relevance, Newest, or Oldest.
- **Prefix Trie Autocomplete:** Caches top-10 words per Trie node for `< 1 ms` accent-normalized and multi-word query suggestions.
- **Optional Semantic Search:** Supports pre-trained 50D GloVe word vectors (`data/glove/glove.6B.50d.txt`) using normalized cosine similarity.
- **Live Document Ingestion:** Add papers dynamically via UI form, `.json`/`.jsonl`, or `.txt` upload (`indexer/delta.py`) using non-blocking atomic snapshots.
- **Academic Web UI:** React + Tailwind CSS interface with inline LaTeX math rendering (KaTeX), query highlighting, and direct links to original `arxiv.org` papers and PDFs.

---

## Architecture & Project Layout

```text
searchEngine_beacon/
├── api/server.py         # HTTP API server & automatic 55k dataset bootstrap
├── common/tokenizer.py   # Accent stripping (NFKD), math filtering & tokenization
├── indexer/
│   ├── parser.py         # Document store & O(1) binary offsets (doc_offsets.bin)
│   ├── lexicon.py        # Vocabulary extraction & word_id lexicon.tsv
│   ├── forward.py        # Per-document forward index
│   ├── inverted.py       # Inverted postings builder & line parser
│   ├── barrels.py        # 32-barrel partitioner & selective disk reader
│   ├── build_index.py    # 5-stage index build CLI
│   ├── delta.py          # File-based non-blocking store for dynamic uploads
│   └── index_reader.py   # Unified read layer over base barrels + delta store
├── search/
│   ├── trie.py           # Prefix Trie with top-10 node caching
│   ├── autocomplete.py   # Thread-safe multi-word autocomplete engine
│   ├── ranking.py        # IDF, TF, position & metadata scoring
│   ├── semantic.py       # GloVe cosine-similarity query expansion
│   └── engine.py         # Multi-word AND search, sorting & URL resolution
├── frontend/             # React 19 + Vite + Tailwind CSS + KaTeX UI
├── data/sample/          # 200-paper sample dataset (sample_200.jsonl)
└── tests/                # Integration, unit & benchmark test suites
```

---

## Quick Start

### 1. Backend
```bash
git clone https://github.com/Sarah-Shahid/searchEngine_beacon.git
cd searchEngine_beacon
pip install -r requirements.txt
python -m api.server
```
On first run, `api/server.py` automatically downloads and indexes the 55,000-paper dataset into `data/index/` (falling back to `data/sample/sample_200.jsonl` if offline).

To build manually:
```bash
python -m indexer.build_index data/raw/arxiv_subset.json
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Configure `VITE_API_BASE_URL` in `frontend/.env` to target a custom backend URL (defaults to `http://localhost:8000`).

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Service health and readiness status |
| `GET` | `/api/stats` | Total indexed papers, delta count & vocabulary size |
| `GET` | `/api/autocomplete?prefix=<q>&limit=6` | Frequency-ranked prefix suggestions |
| `GET` | `/api/search?q=<query>&page=1&page_size=10&sort=relevance` | Paginated search (`relevance`, `newest`, `oldest`) |
| `GET` | `/api/documents` | List dynamically uploaded papers |
| `GET` | `/api/documents/<id>` | Paper metadata by `doc_id` or arXiv ID |
| `POST` | `/api/documents` | Add a paper via JSON payload |
| `POST` | `/api/documents/upload` | Upload `.json`, `.jsonl`, or `.txt` files (`<= 20 MB`) |

---

## Tests & Performance (55,000 Papers)

```bash
python -m pytest tests/test_integration.py -v
python -m tests.benchmark
```

| Metric | Measured Result | CS-250 Target |
|---|---|---|
| Dataset Size | `55,000` papers (`82,122` terms) | `>= 45,000` papers |
| Single-Word Queries (Live) | `8–235 ms` domain (`127.4 ms` avg) | `< 500 ms` |
| Multi-Word Queries (Live) | `5–478 ms` typical | `< 1,500 ms` |
| Autocomplete Latency | `< 0.1 ms` local (`~4.8 ms` live UI) | `< 100 ms` |
| Serving RAM | `149 MB` (`168 MB` with GloVe) | `<= 2,048 MB` |
