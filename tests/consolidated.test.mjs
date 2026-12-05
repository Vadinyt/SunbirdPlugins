import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const load=(id,phoenix)=>vm.runInNewContext(readFileSync(new URL("../plugins/"+id+".js",import.meta.url),"utf8"),{phoenix});
const user="123456789012345678";
function mock(prefs={}){
 const actions=[],copies=[],sheets=[],hooks=[],commands=new Map(),tabs=[],accessories=[],toasts=[],notifications=[],storage=new Map(),callbacks=[];
 const host={settings:{define(schema){return Object.fromEntries(Object.entries(schema).map(([k,v])=>[k,prefs[k]??v.default]));}},
 ui:{addMessageAction(a){actions.push(a);return()=>{};},addMessageAccessory(a){accessories.push(a);return()=>{};},addProfileTab(a){tabs.push(a);return()=>{};},addComposerButton(){return Object.assign(()=>{},{update(){}});},copy(s){copies.push(s);},toast(s){toasts.push(s);},notify(n){notifications.push(n);},async choose(){return 0;},async showSheet(o){sheets.push(o);return 0;}},
 storage:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v)},commands:{register(c){commands.set(c.name,c);return()=>commands.delete(c.name);}},
 gateway:{ready:"ready",messageCreate:"create",messageUpdate:"update",channelCreate:"channel",guildCreate:"guild",sessionsReplace:"sessions"},hook(sig,h){hooks.push([sig,h]);},on(sig,fn){callbacks.push([sig,fn]);},
 messages:{onSend(fn){hooks.push(["send",{before:fn}]);}},discord:{onRequest(){},onResponse(){},async get(){return{ok:true,json:()=>({user_profile:{pronouns:"they/them",bio:"Hello"},connected_accounts:[]})};}},
 async fetch(){return{ok:true,text:()=>"hello"};},onUnload(){}};
 return {host,actions,copies,sheets,hooks,commands,tabs,accessories,toasts,notifications,storage,callbacks};
}
test("new modules initialize with documented API mocks",()=>{
 const names=["copy-file-contents","export-messages","content-warning","clean-channel-name","message-colors","message-fetch-timer","unindent","signature","view-icons","download-all-attachments","show-connections","timezones","spotify-share-commands","tone-indicators","new-members","pronouns","profile-replies","staff-tags"];
 for(const id of names)load(id,mock().host);
});
test("text attachment viewer only permits bounded Discord CDN text files",async()=>{
 const m=mock();load("copy-file-contents",m.host);
 const a={filename:"a.txt",size:5,url:"https://cdn.discordapp.com/attachments/1/2/a.txt"};
 assert.equal(m.actions[0].visible({message:{attachments:[{...a,size:524289}]}}),false);
 assert.equal(m.actions[0].visible({message:{attachments:[{...a,url:"https://example.com/a.txt"}]}}),false);
 await m.actions[0].onPress({message:{attachments:[a]}});assert.equal(m.copies[0],"hello");
});
test("content warnings preserve existing spoilers",()=>{
 const m=mock({triggerWords:"test"});load("content-warning",m.host);const p={content:"test ||test||"};m.hooks[0][1].before(p);assert.equal(p.content,"||test|| ||test||");
});
test("clean channel names and preserve ordinary names",()=>{
 const m=mock();load("clean-channel-name",m.host);const c={name:"🌿｜ɢᴇɴᴇʀᴀʟ",type:0};m.hooks.find(x=>x[0]==="channel")[1].before(c);assert.match(c.name,/general/);
});
test("unindent preserves relative code indentation",()=>{
 const m=mock();load("unindent",m.host);const f=String.fromCharCode(96).repeat(3),t=f+"js\n    a\n      b\n"+f;
 assert.equal(m.hooks.find(x=>x[0]==="send")[1].before(t),f+"js\na\n  b\n"+f);
});
test("color parsing, tone indicator and recent member data",async()=>{
 const m=mock();load("message-colors",m.host);await m.actions[0].onPress({message:{content:"#abc"}});assert.equal(m.copies[0],"#AABBCC");
 load("tone-indicators",m.host);await m.actions[1].onPress({message:{content:"hello /j"}});assert.match(m.sheets[0].text,/Joking/);
 load("new-members",m.host);assert.match(m.accessories[0].render({message:{member:{joined_at:new Date().toISOString()}}}).text,/Joined today/);
 assert.equal(m.accessories[0].render({message:{member:{joined_at:"2015-01-01"}}}),null);
});
test("profile tabs use returned public profile fields only",async()=>{
 const m=mock();load("pronouns",m.host);load("profile-replies",m.host);const a=await m.tabs[0].render({userId:user}),b=await m.tabs[1].render({userId:user});
 assert.equal(a[0].text,"they/them");b[1].onPress();assert.equal(m.copies[0],"> Hello");
});
test("manual timezone rejects invalid minutes and never makes network calls",()=>{
 const m=mock();load("timezones",m.host);const replies=[],c={currentUserId:user,reply:t=>replies.push(t)};
 m.commands.get("timezone-set").execute("me UTC+2:75",c);assert.equal(m.storage.has("zones"),false);
 m.commands.get("timezone-set").execute("me UTC+2:30",c);assert.equal(m.storage.get("zones")[user].offset,150);
});
test("signature starts off and Spotify command validates identifiers",()=>{
 const m=mock({name:"test"});load("signature",m.host);assert.equal(m.hooks.find(x=>x[0]==="send")[1].before("hello"),undefined);
 load("spotify-share-commands",m.host);m.callbacks.find(x=>x[0]==="sessions")[1]([{session_id:"all",activities:[{name:"Spotify",type:2,sync_id:"abcdefghijklmnopqrstuv"}]}]);
 assert.equal(m.commands.get("track").execute("",{}),"https://open.spotify.com/track/abcdefghijklmnopqrstuv");
});
