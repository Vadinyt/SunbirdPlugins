import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const source=readFileSync(new URL("../sunbird-plugins.js",import.meta.url),"utf8");
function run(chosen={}){
 const commands=new Map(), actions=[], tabs=[], unload=[], memory=new Map(), toasts=[];
 let latest={};
 const host={platform:"android",settings:{define(schema){
  latest=Object.assign({},schema);
  const values={};
  for(const [key,spec] of Object.entries(schema)){
   if(spec.type==="button")continue;
   Object.defineProperty(values,key,{enumerable:true,get:()=>Object.hasOwn(chosen,key)?chosen[key]:spec.default,set:v=>{chosen[key]=v;}});
  }
  return values;
 }},storage:{get:k=>memory.get(k),set:(k,v)=>memory.set(k,v),delete:k=>memory.delete(k),keys:()=>Array.from(memory.keys())},
 commands:{register(c){commands.set(c.name,c);return()=>commands.delete(c.name);}},
 ui:{addMessageAction(a){actions.push(a);return()=>{};},addProfileTab(t){tabs.push(t);return()=>{};},toast:t=>toasts.push(t),copy(){},async showSheet(){return -1;},openPage(){}},
 discord:{},fetch(){throw Error("unexpected startup network call");},onUnload(fn){unload.push(fn);}};
 vm.runInNewContext(source,{phoenix:host});
 return {commands,actions,tabs,unload,memory,toasts,schema:()=>latest};
}
test("bundle includes all enabled implemented Android modules with namespaced settings",()=>{
 const r=run();const inv=JSON.parse(readFileSync(new URL("../migration/inventory.json",import.meta.url),"utf8"));
 const extra=JSON.parse(readFileSync(new URL("../migration/equibird.json",import.meta.url),"utf8"));
 assert.equal(Object.keys(r.schema()).filter(k=>k.startsWith("feature__")).length,[...inv.plugins,...extra.plugins].filter(p=>p.enabled&&p.file).length);
 assert.ok(r.commands.has("cat"));assert.ok(r.commands.has("serverinfo"));
 assert.equal(r.tabs.length,1);assert.equal(r.actions.length,2);
 assert.ok(r.schema()["animal-commands__enabled_cat"]);assert.ok(r.schema()["who-reacted__maxUsers"]);assert.ok(r.schema()["codeblock-viewer__highlight"]);
 assert.equal(r.schema()["repo-post__update"],undefined);
 r.schema().feature__repo_post.onChange(true);assert.match(r.toasts.at(-1),/Restart/);
 for(const fn of r.unload)fn();
 assert.equal(r.commands.size,0);
});
test("bundle feature switches are honored at startup",()=>{
 const r=run({feature__animal_commands:false,feature__repo_post:true,feature__selectable_bios:false});
 assert.ok(!r.commands.has("cat"));assert.equal(r.tabs.length,0);
 assert.equal(r.schema()["repo-post__update"].type,"button");assert.equal(r.schema()["repo-post__postUrl"].type,"text");
 assert.equal(r.schema()["animal-commands__enabled_cat"],undefined);
});
test("bundle banner contains valid permission tokens and no dynamic loading",()=>{
 const header=source.split("\n").find(x=>x.startsWith("// @permissions "));
 assert.equal(header,"// @permissions discord gateway http messages");
 assert.doesNotMatch(source,/\beval\s*\(|\bnew\s+Function\s*\(/);
});

test("Equibird additions are opt-in and retain namespaced settings",()=>{
 const normal=run();assert.equal(normal.schema().feature__copy_user_mention.default,false);
 const enabled=run({feature__copy_user_mention:true,feature__copy_user_urls:true,feature__unit_converter:true});
 assert.equal(enabled.actions.length,5);assert.ok(enabled.schema()["unit-converter__myUnits"]);
});
