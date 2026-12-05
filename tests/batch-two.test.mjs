import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const load=(name,phoenix)=>vm.runInNewContext(readFileSync(new URL("../plugins/"+name+".js",import.meta.url),"utf8"),{phoenix});
const channel="123456789012345678",guild="123456789012345679",message="123456789012345680",user="123456789012345681";
const response=data=>({ok:true,status:200,json:()=>data});
test("server info queries only current guild and lists real returned statistics",async()=>{
 let command,unload,page;const paths=[],copied=[];
 const phoenix={commands:{register(c){command=c;return()=>{command=null;};}},onUnload(fn){unload=fn;},ui:{toast(){},openPage(p){page=p;},copy(s){copied.push(s);}},discord:{async get(path){paths.push(path);if(path==="/channels/"+channel)return response({guild_id:guild});if(path==="/guilds/"+guild+"?with_counts=true")return response({id:guild,name:"Example",approximate_member_count:42,roles:[{}],emojis:[],features:["COMMUNITY"]});return response([{type:0},{type:2}]);}}};
 load("server-info",phoenix);
 await command.execute("",{channelId:channel});
 assert.deepEqual(paths,["/channels/"+channel,"/guilds/"+guild+"?with_counts=true","/guilds/"+guild+"/channels"]);
 assert.match(page.sections[1].text,/Members \(approx\.\): 42/);assert.match(page.sections[1].text,/Stickers: Unavailable/);
 page.sections.at(-1).buttons[0].onPress();assert.equal(copied[0],guild);
 unload();assert.equal(command,null);
});
test("server info does not query a guild for a DM",async()=>{
 let command,requests=0,toast;
 load("server-info",{commands:{register(c){command=c;return()=>{};}},onUnload(){},ui:{toast(s){toast=s;},openPage(){throw Error("unexpected page");}},discord:{async get(){requests++;return response({type:1});}}});
 await command.execute("",{channelId:channel});assert.equal(requests,1);assert.match(toast,/not in a server/);
});
test("who reacted performs one requested read, encodes the emoji and handles super reactions",async()=>{
 let action,sheet;const paths=[];
 load("who-reacted",{settings:{define(){return {maxReactions:20,maxUsers:25};}},ui:{addMessageAction(a){action=a;return()=>{};},async choose(o){assert.equal(o.options.length,2);return 1;},async showSheet(o){sheet=o;return -1;},toast(){}},onUnload(){},discord:{async get(p){paths.push(p);return response([{username:"person",global_name:"Name"}]);}}});
 const ctx={channelId:channel,messageId:message,message:{reactions:[{emoji:{id:null,name:"👍"},count:4,count_details:{normal:3,burst:1}}]}};
 assert.equal(action.visible(ctx),true);assert.equal(paths.length,0);
 await action.onPress(ctx);assert.equal(paths[0],"/channels/"+channel+"/messages/"+message+"/reactions/"+encodeURIComponent("👍")+"?limit=25&type=1");assert.match(sheet.text,/Name \(@person\)/);
});
test("who reacted makes no request when dismissed",async()=>{
 let action;
 load("who-reacted",{settings:{define(){return {}; }},ui:{addMessageAction(a){action=a;return()=>{};},async choose(){return -1;},toast(){}},onUnload(){},discord:{get(){throw Error("unexpected request");}}});
 await action.onPress({channelId:channel,messageId:message,message:{reactions:[{emoji:{name:"x",id:null},count:1}]}});
});
test("code viewer opens multiple fenced blocks and copies selected raw code",async()=>{
 let action,sheet;const copied=[];const fence=String.fromCharCode(96).repeat(3);
 load("codeblock-viewer",{settings:{define(){return {highlight:true};}},ui:{addMessageAction(a){action=a;return()=>{};},async choose(o){assert.equal(o.options.length,2);return 1;},async showSheet(o){sheet=o;return 0;},copy(s){copied.push(s);},toast(){}},onUnload(){}});
 const ctx={message:{content:fence+"js\nlet x=1;\n"+fence+"\n"+fence+"py\nprint(2)\n"+fence}};
 assert.equal(action.visible(ctx),true);await action.onPress(ctx);assert.equal(sheet.text,"print(2)");assert.equal(sheet.highlight,true);assert.equal(copied[0],"print(2)");
 assert.equal(action.visible({message:{content:fence+"js\nunterminated"}}),false);
});
function postMock({owner=user,choice=0,initial="before"}={}){
 let schema,content=initial,patched=[],copied=[],lastToast,unload;
 const settings={postUrl:"https://raw.githubusercontent.com/example/repo/main/post.json",channelId:channel,messageId:message,versions:true,limit:"auto"};
 const memory=new Map();
 const data={header:["# Plugins"],plugins:[{name:"Example",version:"1.0.0",short:"Description"}],footer:[]};
 const phoenix={settings:{define(s){schema=s;return settings;}},storage:{get:k=>memory.get(k),set:(k,v)=>memory.set(k,v),delete:k=>memory.delete(k)},onUnload(fn){unload=fn;},ui:{toast(t){lastToast=t;},async showSheet(){return choice;},copy(s){copied.push(s);}},async fetch(){return response(data);},discord:{async me(){return {id:user,premium_type:0};},async get(){return response({id:message,author:{id:owner},content});},async patch(path,body){patched.push({path,body});content=body.content;return response({});}}};
 load("repo-post",phoenix);
 return {schema,settings,memory,patched,copied,toast:()=>lastToast,unload:()=>unload(),setContent:s=>{content=s;}};
}
test("repo post previews without a write, updates owned post after confirmation, restores previous content",async()=>{
 const p=postMock();
 await p.schema.preview.onPress();assert.equal(p.patched.length,0);assert.match(p.copied[0],/Example/);
 await p.schema.update.onPress();assert.equal(p.patched.length,1);assert.equal(p.patched[0].body.allowed_mentions.parse.length,0);assert.equal(p.memory.get("previous").before,"before");
 await p.schema.restore.onPress();assert.equal(p.patched.length,2);assert.equal(p.patched[1].body.content,"before");assert.equal(p.memory.has("previous"),false);
});
test("repo post rejects other authors, cancellation and changed posts",async()=>{
 const other=postMock({owner:guild});await other.schema.update.onPress();assert.equal(other.patched.length,0);assert.match(other.toast(),/does not belong/);
 const cancel=postMock({choice:-1});await cancel.schema.update.onPress();assert.equal(cancel.patched.length,0);
 const changed=postMock();await changed.schema.update.onPress();changed.setContent("manually edited");await changed.schema.restore.onPress();assert.equal(changed.patched.length,1);assert.match(changed.toast(),/changed/);
});
