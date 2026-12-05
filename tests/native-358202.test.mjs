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
 const host={settings:{define:s=>({...Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.default])),palette:"rose",menus:false,composer:false,chatSurface:true,navigation:true})},ui:{patchProps:(m,p)=>{rules.push([m,p]);return()=>removals.push(m);},toast(){}},log:{info(){},error(){}},onUnload:f=>cleanups.push(f)};
 load("native/native-appearance.js",host);
 assert.equal(rules.length,3);assert.equal(rules[0][0],"chat-input-container");assert.equal(rules[1][0].prefix,"navigation.channel:");assert.equal(rules[2][0].prefix,"navigation.category:");
 cleanups[0]();assert.equal(removals.length,3);
});
