# Standard library profilers for CPU time (cProfile/pstats) and heap allocation (tracemalloc).
import cProfile, pstats, tracemalloc
from .policy import CASES,answer
def replay(n):
    # Re-run every deterministic regression case n times to create measurable CPU and memory load.
    for _ in range(n):
        for tenant,question,_ in CASES:
            answer(tenant,question)
if __name__=="__main__":
    # Warm up one pass before profiling so module-level caches do not skew results.
    replay(1)
    # Start tracking Python heap allocations and CPU call timings across 30 replay loops.
    tracemalloc.start()
    p=cProfile.Profile()
    p.runcall(replay,30)
    # Capture peak traced Python bytes and immediately stop allocation tracking overhead.
    current,peak=tracemalloc.get_traced_memory()
    tracemalloc.stop()
    # Report peak heap usage and the top 8 functions ranked by cumulative execution time.
    print("Python peak bytes",peak)
    pstats.Stats(p).strip_dirs().sort_stats("cumulative").print_stats(8)