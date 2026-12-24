import cProfile, pstats, tracemalloc
from .policy import CASES,answer
def replay(n):
    for _ in range(n):
        for tenant,question,_ in CASES:
            answer(tenant,question)
if __name__=="__main__":
    replay(1)
    tracemalloc.start()
    p=cProfile.Profile()
    p.runcall(replay,30)
    current,peak=tracemalloc.get_traced_memory()
    tracemalloc.stop()
    print("Python peak bytes",peak)
    pstats.Stats(p).strip_dirs().sort_stats("cumulative").print_stats(8)