import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const load=(name,phoenix)=>vm.runInNewContext(readFileSync(new URL("../plugins/"+name+".js",import.meta.url),"utf8"),{phoenix});
test("animal commands register all 14, copy valid link, toggle, clean up",async()=>{
 const commands=new Map(), copied=[], hooks=[], settings={};
 let attempts=0, cleanup=0;
 const phoenix={commands:{register(c){commands.set(c.name,c);return()=>commands.delete(c.name);}},
 settings:{define(s){Object.assign(settings,s);return Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.default]));}},
 ui:{copy(s){copied.push(s);},toast(){}},onUnload(fn){hooks.push(fn);},
 async fetch(){attempts++;return {ok:true,json:()=>attempts===1?{url:"javascript:alert(1)"}:{url:"https://images.example.com/dog.png"}};}};
 load("animal-commands",phoenix);
 assert.equal(commands.size,14);
 await commands.get("dog").execute("",{channelId:"1"});
 assert.equal(attempts,2);assert.equal(copied[0],"https://images.example.com/dog.png");
 settings.enabled_dog.onChange(false);assert.equal(commands.has("dog"),false);
 settings.enabled_dog.onChange(true);assert.equal(commands.has("dog"),true);
 for(const fn of hooks){fn();cleanup++;}
 assert.equal(commands.size,0);assert.equal(cleanup,1);
});
test("animal commands do not fetch without a channel",async()=>{
 let registered, calls=0;
 const phoenix={commands:{register(c){if(c.name==="cat")registered=c;return()=>{};}},settings:{define(){return{};}},ui:{toast(){},copy(){throw Error("unexpected copy");}},onUnload(){},fetch(){calls++;}};
 load("animal-commands",phoenix);
 await registered.execute("",{channelId:null});assert.equal(calls,0);
});
test("selectable bios reads only a requested profile, handles errors, copies and unloads",async()=>{
 let tab,unload,removed=false,requestCount=0;const copied=[];
 const phoenix={ui:{addProfileTab(t){tab=t;return()=>{removed=true;}},copy(s){copied.push(s);},toast(){}},discord:{async get(path){requestCount++;assert.equal(path,"/users/123456789012345678/profile");return {ok:true,json:()=>({user_profile:{bio:"Hello"}})};}},onUnload(fn){unload=fn;}};
 load("selectable-bios",phoenix);
 assert.equal(requestCount,0);
 assert.equal((await tab.render({userId:"bad/id"}))[0].type,"text");assert.equal(requestCount,0);
 const blocks=await tab.render({userId:"123456789012345678"});assert.equal(blocks[0].text,"Hello");
 blocks[1].onPress();assert.equal(copied[0],"Hello");
 unload();assert.equal(removed,true);blocks[1].onPress();assert.equal(copied.length,1);
});
test("inventory contains only 84 unique enabled entries and real source files for adaptations",()=>{
 const inventory=JSON.parse(readFileSync(new URL("../migration/inventory.json",import.meta.url),"utf8"));
 assert.equal(inventory.plugins.length,84);
 assert.equal(new Set(inventory.plugins.map(p=>p.id)).size,84);
 for(const p of inventory.plugins){assert.equal(p.enabled,true);assert.ok(p.sourceRepo.startsWith("https://"));assert.equal("settings" in p,false);if(p.file)assert.ok(readFileSync(new URL("../"+p.file,import.meta.url),"utf8").includes("// @platform android"));}
});

test("permission banners use Sunbird's whitespace-delimited tokens",()=>{
 const inventory=JSON.parse(readFileSync(new URL("../migration/inventory.json",import.meta.url),"utf8"));
 const accepted=new Set(["gateway","rewrite","discord","discord-read","discord-write","http","messages","hooks"]);
 for(const plugin of inventory.plugins.filter(p=>p.file)){
  const source=readFileSync(new URL("../"+plugin.file,import.meta.url),"utf8");
  for(const match of source.matchAll(/^\/\/ @permissions\s+([^\r\n]+)$/gm)){
   for(const name of match[1].trim().split(/\s+/)) assert.ok(accepted.has(name),plugin.file+": invalid permission "+name);
  }
  if(plugin.id==="marklong.repo-post") assert.match(source,/^\/\/ @permissions discord http$/m);
 }
});
