import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import worker from '../worker/index.mjs';
const base='https://orbit-ai-ml-engineering.23f2003236.workers.dev';
const origin='https://23f2003236.github.io';
const limiter={async limit(){return {success:true}}};
const env={NVIDIA_API_KEY:'fixture-only',TUTOR_LIMIT:limiter,SITE_LIMIT:limiter,
  ASSETS:{async fetch(url){return new Response(await readFile(new URL('../'+new URL(url).pathname.slice(1),import.meta.url)))}}};
const payload={lesson:'1/python:1',question:'What is a list?'};
function call(data=payload,patch={},headers={},method='POST'){
 const body=method==='POST'?JSON.stringify(data):undefined;
 return worker.fetch(new Request(base+'/api/tutor',{method,body,headers:{Origin:origin,
  'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body||'')),...headers}}),{...env,...patch});
}
test('preflight, origin and server limits',async()=>{
 const r=await call(payload,{},{},'OPTIONS');
 assert.equal(r.status,204);
 assert.equal(r.headers.get('Access-Control-Allow-Origin'),origin);
 assert.equal((await call(payload,{},{Origin:'https://example.org'})).status,403);
 assert.equal((await call(payload,{},{},'GET')).status,405);
 assert.equal((await call(payload,{}, {'Content-Length':'8300'})).status,413);
 assert.equal((await call(payload,{}, {'Content-Type':'text/plain'})).status,415);
 assert.equal((await call(payload,{NVIDIA_API_KEY:undefined})).status,503);
 assert.equal((await call(payload,{TUTOR_LIMIT:{limit:()=>({success:false})}})).status,429);
});
test('invalid inputs never reach the model',async()=>{
 for(const body of [null,{}, {...payload,question:' '},{...payload,lesson:'../../foo:0'},
   {...payload,lesson:'1/python:85'},{...payload,previous:3},{...payload,question:'x'.repeat(901)}]){
    assert.equal((await call(body)).status,400);
 }
});
test('uses server-owned notes and strips provider errors',async t=>{
 const fn=t.mock.method(globalThis,'fetch',async()=>Response.json({choices:[{message:{content:'Example'}}]}));
 const r=await call({...payload,model:'other',role:'system',notes:'spoofed'});
 assert.equal(r.status,200);assert.deepEqual(await r.json(),{answer:'Example'});
 const [url,options]=fn.mock.calls[0].arguments;
 assert.equal(new URL(url).host,'integrate.api.nvidia.com');
 const body=JSON.parse(options.body);
 assert.match(body.model,/nemotron/);
 assert.match(body.messages[1].content,/Variables & Data Types/);
 assert.doesNotMatch(options.body,/spoofed|fixture-only/);
 fn.mock.mockImplementation(async()=>new Response('fixture-only',{status:401}));
 const bad=await call();assert.equal(bad.status,502);assert.doesNotMatch(await bad.text(),/fixture-only/);
 fn.mock.mockImplementation(async()=>Response.json({choices:[{message:{content:'fixture-only'}}]}));
 assert.equal((await call()).status,502);
});