"""Metrics endpoint for a bounded local exercise. Stop with Ctrl+C."""
from prometheus_client import start_http_server
from .telemetry import instrumented,registry,provider
import time
def run():
    server,thread=start_http_server(9109,addr="127.0.0.1",registry=registry)
    try:
        for i in range(90):
            instrumented("shipping cost" if i%3==0 else "shipping")
            time.sleep(1)
    finally:
        server.shutdown()
        server.server_close()
        thread.join()
        provider.shutdown()
if __name__=="__main__":run()