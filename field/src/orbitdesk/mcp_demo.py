# Standard async, process, and environment utilities for spawning the stdio server.
import asyncio,sys,os
# MCP client session primitives and stdio transport helpers.
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client

async def main():
    # Launch the MCP server module as a child process using the current Python interpreter.
    params=StdioServerParameters(command=sys.executable,args=["-m","orbitdesk.mcp_node"],
        env={"PYTHONPATH":os.getenv("PYTHONPATH","")})
    # Open bidirectional stdio streams to the child server process.
    async with stdio_client(params) as (reader,writer):
        # Establish an MCP protocol session over the stdio streams.
        async with ClientSession(reader,writer) as session:
            # Perform the capability handshake before invoking any tools.
            await session.initialize()
            # Query available tools and verify only the expected lookup tool is exposed.
            names=[x.name for x in (await session.list_tools()).tools]
            assert names==["lookup"]
            # Invoke the lookup tool with a sample policy question.
            result=await session.call_tool("lookup",{"question":"return window"})
            assert not result.isError
            # Display the discovered tool names and verify the expected policy text is returned.
            print(names,result.content[0].text)
            assert "30 days" in result.content[0].text

# Run the async client demo when executed as a standalone script.
if __name__=="__main__": asyncio.run(main())