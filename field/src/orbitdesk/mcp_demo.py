import asyncio,sys,os
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client

async def main():
    params=StdioServerParameters(command=sys.executable,args=["-m","orbitdesk.mcp_node"],
        env={"PYTHONPATH":os.getenv("PYTHONPATH","")})
    async with stdio_client(params) as (reader,writer):
        async with ClientSession(reader,writer) as session:
            await session.initialize()
            names=[x.name for x in (await session.list_tools()).tools]
            assert names==["lookup"]
            result=await session.call_tool("lookup",{"question":"return window"})
            assert not result.isError
            print(names,result.content[0].text)
            assert "30 days" in result.content[0].text

if __name__=="__main__": asyncio.run(main())