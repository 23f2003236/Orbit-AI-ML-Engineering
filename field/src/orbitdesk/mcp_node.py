from mcp.server.fastmcp import FastMCP
from orbitdesk.policy import answer
server=FastMCP("north-public-policy")

@server.tool()
def lookup(question:str)->str:
    """Return an approved public policy excerpt from the north shop only."""
    if len(question)>500: raise ValueError("too long")
    key,text=answer("north",question)
    return f"{key or 'unknown'}: {text}"

if __name__=="__main__":
    server.run(transport="stdio")