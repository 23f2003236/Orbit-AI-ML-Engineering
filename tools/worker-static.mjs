// Build a static deploy bundle in dist/ containing only runtime web assets.
import {cpSync, mkdirSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
// Locate repository root and reset the clean output directory.
const root=new URL('../',import.meta.url);
const out=new URL('dist/',root);
rmSync(out,{recursive:true,force:true});
mkdirSync(out);
// Copy all static runtime directories and index.html recursively into dist/.
for(const path of ['assets','index.html','content','css','js']){
  cpSync(fileURLToPath(new URL(path,root)),fileURLToPath(new URL(path,out)),{recursive:true});
}