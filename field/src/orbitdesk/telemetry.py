"""Emit only bounded metadata to a local collector or the console."""
import os,time
# Prometheus metrics primitives and OpenTelemetry console trace exporter.
from prometheus_client import CollectorRegistry,Counter,Histogram,generate_latest
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor,ConsoleSpanExporter
from .policy import answer

# Configure a local OpenTelemetry tracer writing spans directly to stdout for inspection.
provider=TracerProvider()
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace=provider.get_tracer("orbitdesk")
# Isolate Prometheus counters and histograms in an explicit registry rather than the global default.
registry=CollectorRegistry()
latency=Histogram("orbit_service_seconds","End to end",registry=registry)
calls=Counter("orbit_requests","Requests",["outcome"],registry=registry)
def instrumented(q):
    # Measure end-to-end latency and wrap policy lookup in nested parent/child trace spans.
    with latency.time(),trace.start_as_current_span("request") as parent:
        with trace.start_as_current_span("policy.lookup"):
            key,text=answer("north",q)
        # Record only low-cardinality labels (version, answered/abstain) to avoid PII or metric explosion.
        outcome="answered" if key else "abstain"
        parent.set_attribute("policy.version","v5")
        parent.set_attribute("answer.outcome",outcome)
        calls.labels(outcome).inc()
        return text
if __name__=="__main__":
    # Exercise one supported and one abstained query, then dump Prometheus text metrics and flush traces.
    for q in ("shipping","shipping cost"): instrumented(q)
    print(generate_latest(registry).decode())
    provider.shutdown()