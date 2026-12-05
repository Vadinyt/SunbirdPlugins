import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const load=(p,phoenix)=>vm.runInNewContext(readFileSync(new URL("../"+p,import.meta.url),"utf8"),{phoenix});
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test("native counter observes only exact composer events and coalesces updates without retaining text",async()=>{
 const events={},watchers={},mounts=[],removed=[],cleanup=[],logs=[];let wake;
 const host={settings:{define:s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v.default]))},ui:{toast(){},node:id=>({id,accessibilityId:"composer",parent:10,sheet:null}),mount(parent,node){mounts.push([parent,node]);return()=>removed.push(parent);},onEvent(e,fn,o){assert.equal(o.intercept,false);events[e]=fn;return()=>{};},onNode(a,fn){watchers[a]=fn;return()=>{};}},sleep:()=>new Promise(r=>wake=r),log:{warn:s=>logs.push(s)},onUnload:fn=>cleanup.push(fn)};
 load("native/character-counter.js",host);
 events.changeText({node:1,accessibilityId:"search.entry",payload:{text:"private search"}});
 assert.equal(wake,undefined);
 events.changeText({node:1,accessibilityId:"composer",payload:{text:"a"}});
 events.changeText({node:1,accessibilityId:"composer",payload:{text:"hello"}});
 wake();await flush();
 assert.equal(mounts.length,1);assert.equal(mounts[0][1].props.text,"5 / 2000");assert.ok(!JSON.stringify(mounts).includes("hello"));
 events.changeText({node:1,accessibilityId:"composer",payload:{text:""}});
 wake();await flush();assert.equal(mounts[1][1].props.text,"0 / 2000");
 watchers.composer({id:2});assert.equal(removed.length,2);
 for(const fn of cleanup)fn();assert.deepEqual(logs,[]);
});
test("composer controls use exact reversible native IDs",()=>{
 const called=[],removed=[],cleanup=[];let schema;
 load("plugins/composer-controls.js",{settings:{define(s){schema=s;return {gift:true,voice:false};}},ui:{hide(id){called.push(id);return()=>removed.push(id);}},onUnload:fn=>cleanup.push(fn)});
 assert.deepEqual(called,["composer.gift"]);schema.voice.onChange(true);assert.deepEqual(called,["composer.gift","Record Voice Message"]);schema.gift.onChange(false);assert.deepEqual(removed,["composer.gift"]);cleanup[0]();assert.deepEqual(removed,["composer.gift","Record Voice Message"]);
});
test("font manager imports through host picker and restores Discord face",async()=>{
 const calls=[];let schema,values;
 load("native/font-manager.js",{settings:{define(s){schema=s;values={face:"discord"};return values;}},ui:{async importFont(){calls.push("import");return true;},async setDefaultFont(v){calls.push(v);return true;},async choose(){return 1;},toast(){throw Error("unexpected toast");}},onUnload(){}});
 await schema.import.onPress();assert.equal(values.face,"imported");assert.deepEqual(calls,["import","imported"]);await schema.face.onChange("discord");assert.deepEqual(calls,["import","imported","discord"]);
});
test("typing decoration has bounded ephemeral state and removes on message",async()=>{
 const sigs={},changed=[],cleanup=[];let render,removed=false,wake;
 load("plugins/typing-indicator-android.js",{settings:{define(){return {show:true};}},ui:{addMemberDecoration(o){render=o.render;return Object.assign(()=>removed=true,{update:id=>changed.push(id)});},toast(){throw Error("unexpected toast");}},gateway:{typingStart:"typing",messageCreate:"message"},on:(sig,f)=>sigs[sig]=f,sleep:()=>new Promise(r=>wake=r),onUnload:fn=>cleanup.push(fn)});
 const id="123456789012345678";sigs.typing({user_id:id});assert.equal(render({userId:id}).text,"…");sigs.message({author:{id}});assert.equal(render({userId:id}),null);wake();await flush();cleanup[0]();assert.equal(removed,true);assert.equal(changed.length,2);
});
test("all added native palette data has valid hex colors",()=>{
 const src=readFileSync(new URL("../native/native-appearance.js",import.meta.url),"utf8");
 const palettes=JSON.parse(src.match(/const palettes=(\[[^\n]+\]);/)[1]);
 assert.equal(palettes.length,18);assert.equal(new Set(palettes.map(p=>p.id)).size,18);
 for(const p of palettes)for(const k of ["surface","text","muted","accent"])assert.match(p[k],/^[a-f0-9]{6}$/i);
});
