"""Loopback Streamable HTTP with one tool, resource and prompt."""
# Async runtime, CLI argument access, and MCP Streamable HTTP client imports.
import asyncio,sys
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client
# Reuse the FastMCP server instance defined in mcp_node so both transports share tools.
from .mcp_node import server

# Expose a read-only resource describing the tenant scope of this MCP server.
@server.resource("policy://north/scope")
def scope()->str:
    return "Public north policy excerpts only."

# Register a reusable prompt template that instructs the caller to cite policy sources.
@server.prompt()
def explain(question:str)->str:
    return f"Look up this question. Return the quote with its source or ask for clarification. Question: {question}"

async def run():
    # Connect to the local Streamable HTTP MCP endpoint on loopback port 8910.
    async with streamable_http_client("http://127.0.0.1:8910/mcp") as (reader,writer,_):
        async with ClientSession(reader,writer) as session:
            # Complete the MCP initialization handshake before listing or calling primitives.
            await session.initialize()
            # Guard against unexpected tool drift by checking the advertised tool inventory.
            tools=await session.list_tools()
            if {x.name for x in tools.tools}!={"lookup"}:raise RuntimeError("inventory changed")
            # Fetch and print the static scope resource from the server.
            resource=await session.read_resource("policy://north/scope")
            print(resource.contents[0].text)
            # Render the server-side prompt template with a concrete policy question.
            prompt=await session.get_prompt("explain",arguments={"question":"return window"})
            print(prompt.messages[0].content.text)
            # Execute the lookup tool and ensure the server reports success.
            result=await session.call_tool("lookup",{"question":"return window"})
            if result.isError:raise RuntimeError("lookup failed")
            print(result.content[0].text)

if __name__=="__main__":
    # Act as the local HTTP server when --serve is passed; otherwise run the client check.
    if "--serve" in sys.argv:
        # Bind strictly to localhost so the demo endpoint is never exposed externally.
        server.settings.host="127.0.0.1"
        server.settings.port=8910
        server.run(transport="streamable-http")
    else:asyncio.run(run())