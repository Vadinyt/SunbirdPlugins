import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const load=(id,host)=>vm.runInNewContext(readFileSync(new URL("../plugins/"+id+".js",import.meta.url),"utf8"),{phoenix:host});
const id="123456789012345678";
function mock(prefs={}){
 const actions=[],copies=[],commands=new Map(),hooks=[],replies=[],sheets=[],store=new Map();
 const host={settings:{define(schema){return Object.fromEntries(Object.entries(schema).map(([k,v])=>[k,prefs[k]??v.default]));}},
 ui:{addMessageHeaderDecoration(){return Object.assign(()=>{},{update(){}});},addMemberDecoration(){return Object.assign(()=>{},{update(){}});},addMessageAction(a){actions.push(a);return()=>{};},copy(s){copies.push(s);},toast(){},async showSheet(o){sheets.push(o);return 0;},async choose(){return 0;},addComposerButton(){return Object.assign(()=>{},{update(){}});},addProfileTab(){return()=>{};},notify(){}},
 messages:{onSend(fn){hooks.push(fn);},addLocal(...args){replies.push(args);}},
 commands:{register(c){commands.set(c.name,c);return()=>commands.delete(c.name);},list(){return Array.from(commands.values());}},
 storage:{get:k=>store.get(k),set:(k,v)=>store.set(k,v),delete:k=>store.delete(k)},onUnload(){},
 discord:{async get(){return{ok:true,json:()=>({user_profile:{theme_colors:[0,0xffffff]}})};},onRequest(){},onResponse(){}},gateway:{messageCreate:"create",messageUpdate:"update",ready:"ready",sessionsReplace:"sessions",guildCreate:"guild",channelCreate:"channel",typingStart:"typing"},hook(){},on(){},enqueue(){},sleep:async()=>{}};
 return {host,actions,copies,commands,hooks,replies,sheets,store,ctx:{channelId:id,reply:s=>replies.push(s)}};
}
test("every imported module is opt-in and starts without native dependencies in API mock",()=>{
 const inv=JSON.parse(readFileSync(new URL("../migration/equibird.json",import.meta.url),"utf8"));
 assert.equal(inv.plugins.length,94);assert.equal(new Set(inv.plugins.map(p=>p.id)).size,94);
 for(const p of inv.plugins.filter(p=>p.file)){
  const src=readFileSync(new URL("../"+p.file,import.meta.url),"utf8");assert.match(src,/^\/\/ @enabled false$/m);assert.match(src,/^\/\/ @platform android$/m);
  load(p.file.slice("plugins/".length,-3),mock().host);
 }
});
test("copy user URLs, mentions and custom emojis",async()=>{
 const m=mock();for(const n of ["copy-user-mention","copy-user-urls","copy-emoji-markdown"])load(n,m.host);
 const ctx={message:{author:{id},content:"<:sample:"+id+">"}};
 for(const a of m.actions)await a.onPress(ctx);
 assert.deepEqual(m.copies,["<@"+id+">","<https://discord.com/users/"+id+">","<:sample:"+id+">"]);
});
test("base64 and unit viewer: readable output, zero and speed precedence",async()=>{
 const m=mock();load("decode-base64",m.host);load("unit-converter",m.host);
 await m.actions[0].onPress({message:{content:"SGVsbG8="}});assert.equal(m.copies[0],"Hello");
 await m.actions[1].onPress({message:{content:"0 C, 100 km/h, 1000 m"}});assert.match(m.copies[1],/0 C = 32 °F/);assert.match(m.copies[1],/100 km\/h = 62.1 mph/);assert.match(m.copies[1],/1000 m = 3281 ft/);
});
test("outgoing transformations skip commands and code; local preview doesn't send",()=>{
 const m=mock();load("write-upper-case",m.host);load("preview-message",m.host);load("normalize-message-links",m.host);
 assert.equal(m.hooks[0]("hello. world"),"Hello. World");assert.equal(m.hooks[0]("/hello"),undefined);
 assert.equal(m.hooks[1]("https://canary.discord.com/channels/1/2"),"https://discord.com/channels/1/2");
 m.commands.get("preview").execute("hello",m.ctx);assert.equal(m.replies[0][1],"hello");
});
test("profile color copying, timestamps and custom commands",async()=>{
 const m=mock();for(const n of ["copy-profile-colors","send-timestamps","custom-commands"])load(n,m.host);
 await m.actions[0].onPress({message:{author:{id}}});assert.equal(m.copies[0],"Primary-color #000000, Secondary-Color #ffffff");
 m.commands.get("timestamp").execute("2026-12-24T18:00:00Z R",m.ctx);assert.match(m.copies[1],/^<t:\d+:R>$/);
 m.commands.get("tag-create").execute("test hello {{args}}",m.ctx);assert.equal(m.commands.get("test").execute("world",m.ctx),"hello world");m.commands.get("tag-delete").execute("test",m.ctx);assert.equal(m.commands.has("test"),false);
});
