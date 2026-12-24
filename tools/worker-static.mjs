import {cpSync, mkdirSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url);
const out=new URL('dist/',root);
rmSync(out,{recursive:true,force:true});
mkdirSync(out);
for(const path of ['assets','index.html','content','css','js']){
  cpSync(fileURLToPath(new URL(path,root)),fileURLToPath(new URL(path,out)),{recursive:true});
}