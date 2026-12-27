# Import FastMCP server wrapper and the deterministic local policy lookup function.
from mcp.server.fastmcp import FastMCP
from orbitdesk.policy import answer
# Instantiate a named MCP server scoped to the north shop's public policies.
server=FastMCP("north-public-policy")

@server.tool()
def lookup(question:str)->str:
    """Return an approved public policy excerpt from the north shop only."""
    # Enforce a bounded input length to prevent oversized queries from reaching retrieval.
    if len(question)>500: raise ValueError("too long")
    # Resolve the question against the hardcoded "north" tenant and format with its source ID.
    key,text=answer("north",question)
    return f"{key or 'unknown'}: {text}"

# Start the MCP server over standard I/O when invoked as a script or module.
if __name__=="__main__":
    server.run(transport="stdio")