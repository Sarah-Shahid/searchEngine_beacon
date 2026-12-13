#The author of this program is Muhammad Talal Tahir.
#The purpose of this program is to time the search engine against the project requirements.
# Run:  python -m tests.benchmark  
# for no semantic search: python -m tests.benchmark --no-semantic              
  
import os
import sys
import time

from indexer.index_reader import IndexReader
from search.engine import SearchEngine

RUNS = 5                  # timed runs per query (after 1 warm-up run)
LIMIT_1_WORD_MS = 500     # requirement: single word query < 500 ms
LIMIT_LONG_MS = 1500      # requirement: 5 word query < 1.5 s (also the cap for 2-4 words)
LIMIT_AUTOCOMPLETE_MS = 100
LIMIT_RAM_MB = 2048       # requirement: <= 2 GB for datasets under 100,000 papers

# Queries of 1 to 5 words. The last query of each length is the worst case:
# very common words, which have the longest postings lists.
QUERIES = {
    1: ["quantum", "algorithm", "the"],
    2: ["neural network", "quantum computing", "of the"],
    3: ["data structures algorithms", "deep learning models", "of the and"],
    4: ["fast sorting algorithms analysis", "quantum error correction codes", "of the and in"],
    5: ["graph neural network node classification",
        "quantum machine learning algorithms analysis", "of the and in a"],
}

PREFIXES = ["a", "al", "alg", "quant", "data str", "neural net"]


def memory_mb():
    # RAM used by this Python process right now, in MB (standard library only)
    try:
        if sys.platform == "win32":
            import ctypes
            from ctypes import wintypes

            class PMC(ctypes.Structure):
                _fields_ = [("cb", wintypes.DWORD), ("PageFaultCount", wintypes.DWORD),
                            ("PeakWorkingSetSize", ctypes.c_size_t),
                            ("WorkingSetSize", ctypes.c_size_t),
                            ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                            ("QuotaPagedPoolUsage", ctypes.c_size_t),
                            ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                            ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                            ("PagefileUsage", ctypes.c_size_t),
                            ("PeakPagefileUsage", ctypes.c_size_t)]

            kernel32 = ctypes.windll.kernel32
            psapi = ctypes.windll.psapi
            kernel32.GetCurrentProcess.restype = wintypes.HANDLE
            psapi.GetProcessMemoryInfo.argtypes = [wintypes.HANDLE,
                                                   ctypes.POINTER(PMC), wintypes.DWORD]
            psapi.GetProcessMemoryInfo.restype = wintypes.BOOL
            counters = PMC()
            counters.cb = ctypes.sizeof(PMC)
            psapi.GetProcessMemoryInfo(kernel32.GetCurrentProcess(),
                                       ctypes.byref(counters), counters.cb)
            return counters.WorkingSetSize / (1024 * 1024)

        import resource      # Linux / Mac: peak memory so far
        peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
        return peak / (1024 * 1024) if sys.platform == "darwin" else peak / 1024
    except Exception:
        return None


def time_query(engine, query):
    engine.search(query)                       # warm-up run (fills the OS file cache)
    times, total = [], 0
    for _ in range(RUNS):
        t = time.perf_counter()
        result = engine.search(query)
        times.append((time.perf_counter() - t) * 1000)
        total = result["total"]
    return total, sum(times) / len(times), max(times)


def main():
    use_semantic = "--no-semantic" not in sys.argv
    lines = []

    def log(text=""):
        print(text)
        lines.append(text)

    t = time.perf_counter()
    reader = IndexReader()
    engine = SearchEngine(reader, use_semantic=use_semantic)
    startup = time.perf_counter() - t

    log("BEACON benchmark")
    log(f"papers indexed  : {reader.num_docs()}")
    log(f"startup         : {startup:.2f} s")
    log(f"semantic search : {'ON' if engine.semantic is not None else 'OFF'}")
    log(f"runs per query  : {RUNS} (after 1 warm-up)")
    log()

    # ---- query speed -------------------------------------------------------
    log("QUERY SPEED")
    log(f"{'words':<5} | {'query':<44} | {'results':>7} | {'avg ms':>7} | "
        f"{'max ms':>7} | {'limit':>5} | result")
    log("-" * 98)
    fails = 0
    for n_words, queries in QUERIES.items():
        limit = LIMIT_1_WORD_MS if n_words == 1 else LIMIT_LONG_MS
        for q in queries:
            total, avg, worst = time_query(engine, q)
            ok = avg < limit
            fails += 0 if ok else 1
            log(f"{n_words:<5} | {q:<44} | {total:>7} | {avg:>7.1f} | "
                f"{worst:>7.1f} | {limit:>5} | {'PASS' if ok else 'FAIL'}")
    log()

    # ---- autocomplete ------------------------------------------------------
    log("AUTOCOMPLETE")
    ac = None
    try:
        from search.autocomplete import AutocompleteEngine
        t = time.perf_counter()
        ac = AutocompleteEngine.from_lexicon()
        log(f"autocomplete load: {time.perf_counter() - t:.2f} s")
        for prefix in PREFIXES:
            ac.autocomplete(prefix)            # warm-up
            times = []
            for _ in range(20):
                t = time.perf_counter()
                ac.autocomplete(prefix, limit=6)
                times.append((time.perf_counter() - t) * 1000)
            avg, worst = sum(times) / len(times), max(times)
            ok = worst < LIMIT_AUTOCOMPLETE_MS
            fails += 0 if ok else 1
            log(f"  prefix {prefix!r:<14} avg {avg:6.2f} ms  max {worst:6.2f} ms  "
                f"limit {LIMIT_AUTOCOMPLETE_MS}  {'PASS' if ok else 'FAIL'}")
    except (ImportError, FileNotFoundError) as e:
        log(f"  skipped: {e}")
    log()

    # ---- memory ------------------------------------------------------------
    log("MEMORY")
    mem = memory_mb()
    if mem is None:
        log("  could not measure memory on this system")
    else:
        ok = mem <= LIMIT_RAM_MB
        fails += 0 if ok else 1
        log(f"  RAM in use (index reader + search + GloVe + autocomplete): "
            f"{mem:.0f} MB  limit {LIMIT_RAM_MB} MB  {'PASS' if ok else 'FAIL'}")
    log()

    log("Not measured here: indexing one new paper (< 1 minute), because the "
        "add-document feature is not built yet.")
    log()
    log("ALL CHECKS PASSED" if fails == 0 else f"{fails} CHECK(S) FAILED")

    os.makedirs("docs", exist_ok=True)
    with open(os.path.join("docs", "benchmark_results.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()