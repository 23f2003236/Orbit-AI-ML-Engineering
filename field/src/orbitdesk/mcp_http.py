"""Loopback Streamable HTTP with one tool, resource and prompt."""
import asyncio,sys
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client
from .mcp_node import server

@server.resource("policy://north/scope")
def scope()->str:
    return "Public north policy excerpts only."

@server.prompt()
def explain(question:str)->str:
    return f"Look up this question. Return the quote with its source or ask for clarification. Question: {question}"

async def run():
    async with streamable_http_client("http://127.0.0.1:8910/mcp") as (reader,writer,_):
        async with ClientSession(reader,writer) as session:
            await session.initialize()
            tools=await session.list_tools()
            if {x.name for x in tools.tools}!={"lookup"}:raise RuntimeError("inventory changed")
            resource=await session.read_resource("policy://north/scope")
            print(resource.contents[0].text)
            prompt=await session.get_prompt("explain",arguments={"question":"return window"})
            print(prompt.messages[0].content.text)
            result=await session.call_tool("lookup",{"question":"return window"})
            if result.isError:raise RuntimeError("lookup failed")
            print(result.content[0].text)

if __name__=="__main__":
    if "--serve" in sys.argv:
        server.settings.host="127.0.0.1"
        server.settings.port=8910
        server.run(transport="streamable-http")
    else:asyncio.run(run())