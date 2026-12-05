import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const load=(path,phoenix)=>vm.runInNewContext(readFileSync(new URL("../"+path,import.meta.url),"utf8"),{phoenix});
const uid="123456789012345678",cid="123456789012345679",mid="123456789012345680";
function mock(prefs={}){
 const actions=[],commands=new Map(),hooks=[],interceptors=[],responses=[],requests=[],writes=[],copies=[],toasts=[],sheets=[],tabs=[],pages=[],storage=new Map(),cleanups=[],patches=[],removed=[],events=[];
 let settings;
 const host={platform:"android",settings:{define(schema){settings=schema;return Object.fromEntries(Object.entries(schema).map(([k,v])=>[k,prefs[k]??v.default]));}},
 ui:{addMessageAction(a){actions.push(a);return()=>{};},addProfileTab(a){tabs.push(a);return()=>{};},addComposerButton(){return Object.assign(()=>{},{update(){}});},addHeaderButton(a){actions.push(a);return()=>{};},copy(s){copies.push(s);},toast(s){toasts.push(s);},async choose(){return 0;},async showSheet(o){sheets.push(o);return 0;},openPage(p){pages.push(p);},patchProps(m,p,o){patches.push([m,p,o]);return()=>removed.push(m);},root(){return 1;},node(id){return id===1?{id:1,kind:"view",accessibilityId:"message.content:"+uid,children:[2]}:{id:2,kind:"input",accessibilityId:"composer.input",parent:1,children:[]};},find(){return[];}},
 storage:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v),delete:k=>storage.delete(k)},
 commands:{register(c){commands.set(c.name,c);return()=>commands.delete(c.name);}},
 messages:{onSend(fn){interceptors.push(fn);}},gateway:{messageCreate:"create",messageUpdate:"update",typingStart:"typing"},hook(sig,h){hooks.push([sig,h]);},enqueue(sig,p){events.push([sig,p]);},onUnload(fn){cleanups.push(fn);},log:{info(){},error(){}},
 discord:{onResponse(f,h){responses.push(h);},onRequest(f,h){requests.push(h);},async get(){return{ok:true,json:()=>[{id:mid,type:1,since:"2024-01-01"}]};},async put(p){writes.push(["put",p]);return{ok:true};},async post(p,b){writes.push(["post",p,b]);return{ok:true};}},async fetch(){return{ok:true,json:()=>({linksByPlatform:{}})};}};
 return {host,actions,commands,hooks,interceptors,responses,requests,writes,copies,toasts,sheets,tabs,pages,storage,cleanups,patches,removed,events,settings:()=>settings};
}
test("new recreation modules initialize",()=>{
 for(const id of ["better-plus-reacts","husk","ingtoninator","replace-google-search","polish-wording","no-track","repeat-messages","more-commands","song-link","sticker-blocker","client-side-block","silence-users","friendship-ranks","hide-media","attachment-info","quoter"])load("plugins/"+id+".js",mock().host);
});
test("native theme installs only scoped color rules and cleans them up",()=>{
 const m=mock({palette:"catppuccin",menus:true,composer:true,timestamps:true,authors:false});
 load("native/native-appearance.js",m.host);
 assert.equal(m.patches.length,6);assert.equal(m.patches[0][0],"message.actions.root");assert.equal(m.patches[0][1].background,0xff1e1e2e);
 assert.equal(m.patches[0][2].target,"sheet");assert.ok(m.patches.every(x=>typeof x[0]==="string"||x[0].prefix==="message.timestamp:"));
 for(const fn of m.cleanups)fn();assert.equal(m.removed.length,6);
 const off=mock();load("native/native-appearance.js",off.host);assert.equal(off.patches.length,0);
});
test("native diagnostics redacts snowflakes and keeps only structural metadata",()=>{
 const m=mock();load("native/native-diagnostics.js",m.host);m.actions[0].onPress();const raw=m.pages[0].sections[1].text;
 assert.ok(!raw.includes(uid));assert.match(raw,/message\.content:<redacted>/);assert.match(raw,/composer\.input/);
});
test("no-track matches only exact analytics paths",()=>{
 const m=mock();load("plugins/no-track.js",m.host);assert.equal(m.requests[0]({path:"/science"}),false);assert.equal(m.requests[0]({path:"/science/other"}),undefined);
});
test("repeat defaults to copy and never sends without explicit selection",async()=>{
 const m=mock();load("plugins/repeat-messages.js",m.host);await m.actions[0].onPress({channelId:cid,messageId:mid,message:{content:"Hi"}});assert.equal(m.copies[0],"Hi");assert.equal(m.writes.length,0);
});
test("sticker filter and local ping mute are local changes",()=>{
 const m=mock();load("plugins/sticker-blocker.js",m.host);m.actions[0].onPress({message:{sticker_items:[{id:mid}]}});const msg={sticker_items:[{id:mid},{id:uid}]};m.hooks[0][1].before(msg);assert.equal(msg.sticker_items.length,1);assert.equal(msg.sticker_items[0].id,uid);
 load("plugins/silence-users.js",m.host);m.actions[1].onPress({currentUserId:uid,message:{author:{id:mid}}});const ping={guild_id:cid,author:{id:mid},mentions:[{id:uid}],mention_everyone:true};m.hooks.findLast(x=>x[0]==="create")[1].before(ping);assert.equal(ping.mentions.length,0);assert.equal(m.writes.length,0);
});
test("polish wording preserves protected links and fixes contractions",()=>{
 const m=mock({fixCapitalization:true});load("plugins/polish-wording.js",m.host);assert.equal(m.interceptors[0]("i dont know. you cant"),"I don't know. You can't");assert.equal(m.interceptors[0]("https://example.com"),undefined);
});
test("local commands don't send and reject invalid dice",()=>{
 const m=mock();load("plugins/more-commands.js",m.host);const out=[],ctx={reply:t=>out.push(t)};assert.equal(m.commands.get("rolldice").execute("1",ctx),undefined);assert.match(out[0],/2–1000000/);assert.equal(m.commands.get("choose").execute("only",ctx),undefined);assert.equal(out[1],"Choice: only");
});
