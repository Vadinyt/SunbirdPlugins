import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const load=(p,phoenix)=>vm.runInNewContext(readFileSync(new URL("../"+p,import.meta.url),"utf8"),{phoenix});
const first="123456789012345678",second="123456789012345679";
test("native server switcher only dispatches explicitly selected live press-enabled rows",async()=>{
 let open,cleanup,changed=false;
 const calls=[],toasts=[];
 const host={settings:{define:()=>({compact:false})},ui:{
 find:()=>[1,2],node:id=>({accessibilityId:"navigation.server:"+(id===1&&!changed?first:second),on:id===1?["press"]:[]}),
 dispatch:(...a)=>{calls.push(a);return true;},onNode:()=>()=>{},addHeaderButton:o=>{open=o.onPress;return()=>{};},toast:t=>toasts.push(t),choose:async()=>0
 },discord:{get:async()=>({ok:true,json:()=>[{id:first,name:"First"},{id:second,name:"Second"}]})},onUnload:fn=>cleanup=fn};
 load("native/server-switcher.js",host);await open();assert.equal(calls.length,1);assert.equal(calls[0][0],1);assert.equal(calls[0][1],"press");
 host.ui.choose=async()=>{changed=true;return 0;};await open();assert.equal(calls.length,1);assert.match(toasts.at(-1),/row changed/);
 cleanup();
});
test("native appearance registers optional rules only on confirmed anchors",()=>{
 const rules=[],removals=[],cleanups=[];
 const host={settings:{define:s=>({...Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.default])),palette:"rose",menus:false,composer:false,chatSurface:true,navigation:true})},ui:{patchProps:(m,p,o)=>{assert.ok(o!==null&&typeof o==="object","Rust binding requires options object");rules.push([m,p]);return()=>removals.push(m);},toast(){}},log:{info(){},error(){}},onUnload:f=>cleanups.push(f)};
 load("native/native-appearance.js",host);
 assert.equal(rules.length,3);assert.equal(rules[0][0],"chat-input-container");assert.equal(rules[1][0].prefix,"navigation.channel:");assert.equal(rules[2][0].prefix,"navigation.category:");
 cleanups[0]();assert.equal(removals.length,3);
});

test("palette registration supplies actual options objects for every rule",()=>{
 const rules=[],errors=[],cleanups=[],removals=[];
 const host={settings:{define:s=>({...Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.default])),palette:"rose",menus:true,composer:true,chatSurface:true,navigation:true,timestamps:true,authors:true})},ui:{patchProps(m,p,o){if(o===null||typeof o!=="object")throw TypeError("Error converting from js 'undefined' into type 'object'");rules.push([m,p,o]);return()=>removals.push(m);},toast(){}},log:{info(){},error:e=>errors.push(e)},onUnload:f=>cleanups.push(f)};
 load("native/native-appearance.js",host);
 assert.equal(errors.length,0);assert.equal(rules.length,10);assert.equal(rules[0][2].target,"sheet");assert.ok(rules.slice(1).every(r=>Object.keys(r[2]).length===0));
 cleanups[0]();assert.equal(removals.length,10);
});
test("compact server switcher passes explicit patch options",()=>{
 let cleanup;const calls=[];
 load("native/server-switcher.js",{settings:{define:()=>({compact:true})},ui:{find:()=>[],node(){},dispatch(){},onNode:()=>()=>{},patchProps(m,p,o){assert.ok(o!==null&&typeof o==="object");calls.push(m);return()=>{};},addHeaderButton:()=>()=>{},toast(){}},onUnload:f=>cleanup=f});
 assert.equal(calls.length,1);cleanup();
});

test("ordinary Android rows with an empty list_on array become eligible only after a real observed press",async()=>{
 let observe,created,command,cleanup,selection=0;
 const calls=[],toasts=[];
 const host={settings:{define:()=>({compact:false})},ui:{
 find:()=>[1,2],node:id=>({id,accessibilityId:"navigation.server:"+(id===1?first:second),on:[]}),
 dispatch:(...a)=>{calls.push(a);return true;},onNode:(m,f)=>{created=f;return()=>{};},
 onEvent:(event,fn,opts)=>{assert.equal(event,"press");assert.equal(opts.intercept,false);observe=fn;return()=>{};},
 addHeaderButton(){throw Error("host names not read yet");},toast:t=>toasts.push(t),choose:async()=>selection
 },commands:{register(c){command=c;return()=>{};}},discord:{get:async()=>({ok:true,json:()=>[{id:first,name:"First"},{id:second,name:"Second"}]})},onUnload:fn=>cleanup=fn};
 load("native/server-switcher.js",host);
 assert.equal(command.name,"server-switch");
 await command.execute();assert.equal(calls.length,0);
 observe({node:2,accessibilityId:"navigation.server:"+second,payload:{unexpected:"data"}});
 await command.execute();assert.equal(calls.length,0);
 observe({node:1,accessibilityId:"navigation.server:"+first,payload:{}});
 await command.execute();assert.equal(calls.length,1);assert.equal(calls[0][0],1);
 created({id:1});
 await command.execute();assert.equal(calls.length,1);
 cleanup();
});

test("unnamed press wrapper around a unique server row is replayed only while the same row remains mounted",async()=>{
 let press,open,cleanup,ambiguous=false;const calls=[],toasts=[];
 const nodes=()=>({1:{id:1,accessibilityId:"navigation.server:"+first,parent:10,children:[]},2:{id:2,accessibilityId:"navigation.server:"+second,parent:10,children:[]},10:{id:10,accessibilityId:null,children:ambiguous?[1,2]:[1]}});
 const host={settings:{define:()=>({compact:false})},ui:{find:()=>[1,2],node:id=>nodes()[id],dispatch:(...x)=>{calls.push(x);return true;},onNode:()=>()=>{},onEvent:(e,f)=>{press=f;return()=>{};},addHeaderButton:o=>{open=o.onPress;return()=>{};},choose:async()=>0,toast:s=>toasts.push(s)},discord:{get:async()=>({ok:true,json:()=>[{id:first,name:"First"},{id:second,name:"Second"}]})},onUnload:f=>cleanup=f};
 load("native/server-switcher.js",host);
 press({node:10,accessibilityId:null,payload:{}});await open();assert.equal(calls.length,1);assert.equal(calls[0][0],10);
 ambiguous=true;await open();assert.equal(calls.length,1);cleanup();
});
