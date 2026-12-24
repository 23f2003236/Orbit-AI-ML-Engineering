"""Emit only bounded metadata to a local collector or the console."""
import os,time
from prometheus_client import CollectorRegistry,Counter,Histogram,generate_latest
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor,ConsoleSpanExporter
from .policy import answer

provider=TracerProvider()
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace=provider.get_tracer("orbitdesk")
registry=CollectorRegistry()
latency=Histogram("orbit_service_seconds","End to end",registry=registry)
calls=Counter("orbit_requests","Requests",["outcome"],registry=registry)
def instrumented(q):
    with latency.time(),trace.start_as_current_span("request") as parent:
        with trace.start_as_current_span("policy.lookup"):
            key,text=answer("north",q)
        outcome="answered" if key else "abstain"
        parent.set_attribute("policy.version","v5")
        parent.set_attribute("answer.outcome",outcome)
        calls.labels(outcome).inc()
        return text
if __name__=="__main__":
    for q in ("shipping","shipping cost"): instrumented(q)
    print(generate_latest(registry).decode())
    provider.shutdown()