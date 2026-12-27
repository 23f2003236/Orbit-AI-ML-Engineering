"""Metrics endpoint for a bounded local exercise. Stop with Ctrl+C."""
# Prometheus HTTP exporter and shared telemetry objects from this package.
from prometheus_client import start_http_server
from .telemetry import instrumented,registry,provider
import time
def run():
    # Expose the Prometheus metrics registry on loopback port 9109 in a background thread.
    server,thread=start_http_server(9109,addr="127.0.0.1",registry=registry)
    try:
        # Emit a mix of unsupported and supported queries once per second for 90 iterations.
        for i in range(90):
            instrumented("shipping cost" if i%3==0 else "shipping")
            time.sleep(1)
    finally:
        # Ensure the HTTP server socket, worker thread, and trace provider flush cleanly on exit.
        server.shutdown()
        server.server_close()
        thread.join()
        provider.shutdown()
# Run the bounded metrics server loop when invoked directly.
if __name__=="__main__":run()