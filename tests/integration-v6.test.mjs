import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const load=(id,p)=>vm.runInNewContext(readFileSync(new URL("../plugins/"+id+".js",import.meta.url),"utf8"),{phoenix:p});
const id="123456789012345678",guild="123456789012345679",other="123456789012345680",message="123456789012345681";
function mock(prefs={}){
 const tabs=[],actions=[],hooks=[],events={},commands=new Map(),requests=[],writes=[],sheets=[],notices=[],storage=new Map(),updates=[],responses=[],onreq=[];
 const p={settings:{define:s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,prefs[k]??v.default]))},ui:{toast:m=>notices.push(m),addProfileTab(x){tabs.push(x);return()=>{};},addMessageAction(x){actions.push(x);return()=>{};},addMessageHeaderDecoration(x){return Object.assign(()=>{},{update:v=>updates.push(v)});},async choose(){return 0;},async showSheet(x){sheets.push(x);return 0;},copy(){}},
 gateway:{ready:"ready",userGuildSettingsUpdate:"flags",guildCreate:"guild",messageCreate:"message",messageUpdate:"edit",callCreate:"call",callUpdate:"call-update"},on:(sig,f)=>{events[sig]=f;},hook:(sig,h)=>hooks.push([sig,h]),storage:{get:k=>storage.get(k),set:(k,v)=>storage.set(k,v)},commands:{register(c){commands.set(c.name,c);return()=>{};}},onUnload(){},
 discord:{async me(){return{id};},async get(path){requests.push(path);let d=path==="/users/@me/channels"?[{type:3,name:"Shared",recipients:[{id:other}]}]:path==="/channels/"+id?{type:3,guild_id:guild}:path==="/guilds/"+guild?{features:["COMMUNITY"]}:path.endsWith(message)?{id:message,channel_id:id,content:"Hi ||secret||",author:{username:"Example"}}:[];return{ok:true,json:()=>d};},async patch(path,body){writes.push([path,body]);return{ok:true,json:()=>({guild_id:guild,flags:body.flags})};},onResponse(f,h){responses.push(h);},onRequest(f,h){onreq.push(h);}}};
 return {p,tabs,actions,hooks,events,commands,requests,writes,sheets,notices,storage,updates,responses,onreq};
}
test("show all channels preserves other flag bits and makes no write without known flags",async()=>{
 const m=mock();load("auto-show-all-channels",m.p);const out=[],ctx={channelId:id,currentUserId:id,reply:x=>out.push(x)};
 await m.commands.get("show-all-channels").execute("",ctx);assert.equal(m.writes.length,0);
 m.events.ready({user:{id},user_guild_settings:{entries:[{guild_id:guild,flags:16384+37}]}});
 await m.commands.get("show-all-channels").execute("",ctx);assert.equal(m.writes.length,1);assert.equal(m.writes[0][1].flags,37);
});
test("mutual groups are requested only after opening the profile",async()=>{
 const m=mock();load("mutual-group-dms",m.p);assert.equal(m.requests.length,0);const a=await m.tabs[0].render({userId:other,currentUserId:id});assert.equal(a[0].title,"Shared");assert.equal(m.requests.length,1);
});
test("link preview only accesses current channel, hides spoiler text",async()=>{
 const m=mock();load("message-link-embeds",m.p);const c={channelId:id,message:{content:"https://discord.com/channels/@me/"+other+"/"+message}};
 assert.equal(m.actions[0].visible(c),false);c.message.content="https://discord.com/channels/@me/"+id+"/"+message;await m.actions[0].onPress(c);assert.equal(m.requests.length,1);assert.match(m.sheets[0].text,/\[spoiler hidden\]/);assert.ok(!m.sheets[0].text.includes("secret"));
});
test("call muting is local and limited to selected DM",async()=>{
 const m=mock();load("ignore-calls",m.p);const c={channelId:id,currentUserId:id,reply(){}};
 await m.commands.get("ignore-calls").execute("",c);const call={channel_id:id,ringing:[id,other]};m.hooks[0][1].before(call);assert.equal(call.ringing.length,1);assert.equal(call.ringing[0],other);assert.equal(m.writes.length,0);
});
test("reply notification control only affects replies to self",()=>{
 const m=mock({always:true});load("reply-ping-control",m.p);m.events.ready({user:{id,username:"Me"}});
 const msg={author:{id:other},referenced_message:{author:{id}},mentions:[]};m.hooks[0][1].before(msg);assert.equal(msg.mentions[0].id,id);
});
test("public badges update native decoration from public flags",()=>{
 const m=mock();load("show-badges-in-chat",m.p);m.events.message({author:{id:other,public_flags:1<<22}});assert.equal(m.updates[0],other);assert.equal(m.actions[0].visible({message:{author:{public_flags:1<<22}}}),true);
});
test("local hidden message filtering never sends an HTTP mutation",()=>{
 const m=mock();load("hide-messages",m.p);m.actions[0].onPress({channelId:id,messageId:message});assert.equal(m.hooks[0][1].before({channel_id:id,id:message}),false);assert.equal(m.writes.length,0);
});
test("JPEG extension changes only when declared MIME matches",()=>{
 const m=mock();load("fix-file-extensions",m.p);const b={files:[{filename:"x.jfif",content_type:"image/jpeg"},{filename:"x.mkv",content_type:"video/x-matroska"},{filename:"x.jfif",content_type:"application/octet-stream"}]};const out=m.onreq[0]({json:()=>b});assert.equal(out.body.files[0].filename,"x.jpg");assert.equal(out.body.files[1].filename,"x.mkv");assert.equal(out.body.files[2].filename,"x.jfif");
});
test("new server notification automation defaults off and manual action confirms",async()=>{
 const m=mock();load("new-guild-settings",m.p);m.events.guild({id:guild,joined_at:new Date().toISOString()});assert.equal(m.writes.length,0);
 await m.commands.get("apply-guild-notifications").execute("",{channelId:id,reply(){}});assert.equal(m.writes.length,1);assert.equal(m.writes[0][0],"/users/@me/guilds/"+guild+"/settings");
});
test("full bundle has all regular and native sources, no duplicate module IDs",()=>{
 const full=readFileSync(new URL("../sunbird-plugins-full.js",import.meta.url),"utf8"),basic=readFileSync(new URL("../sunbird-plugins.js",import.meta.url),"utf8");
 const n=JSON.parse(readFileSync(new URL("../migration/native.json",import.meta.url),"utf8")).plugins;
 const a=JSON.parse(readFileSync(new URL("../migration/inventory.json",import.meta.url),"utf8")).plugins;
 const b=JSON.parse(readFileSync(new URL("../migration/equibird.json",import.meta.url),"utf8")).plugins;
 const paths=[...a,...b].filter(x=>x.enabled&&x.file).map(x=>x.file);
 assert.equal(new Set([...paths,...n.map(x=>x.file)]).size,paths.length+n.length);
 for(const p of [...paths,...n.map(x=>x.file)])assert.ok(full.includes(readFileSync(new URL("../"+p,import.meta.url),"utf8").trim()),p);
 for(const p of n){assert.ok(!basic.includes(readFileSync(new URL("../"+p.file,import.meta.url),"utf8").trim()));assert.match(full,new RegExp('"id":"'+p.file.slice(7,-3)+'"[^\\n]*"defaultEnabled":false'));}
 assert.match(full,/^\/\/ @permissions discord discord-read gateway hooks http messages$/m);
});
