import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const code=readFileSync(new URL("../native/native-diagnostics.js",import.meta.url),"utf8");
test("APK-specific audit records static evidence without overstating runtime compatibility",()=>{
 const a=JSON.parse(readFileSync(new URL("../migration/apk-358202-audit.json",import.meta.url),"utf8"));
 assert.equal(a.discordManifest.build,"35820200000000");assert.match(a.sha256,/^[a-f0-9]{64}$/);assert.equal(a.dexFiles,4);assert.ok(a.runtimeStringEvidence.present.includes("patchProps"));assert.ok(a.runtimeStringEvidence.notFound.includes("addChannelDecoration"));
});
test("multi-screen capture is local, bounded, and redacts identifiers and unknown name components",async()=>{
 let schema,stage=0,pages=[],copied=[],cleanup,header;
 const host={platform:"android",ui:{root:()=>1,node(id){return id===1?{id:1,kind:"view",accessibilityId:"server.SecretGuildName:123456789012345678",children:[2]}:{id:2,kind:"text",accessibilityId:stage?"composer.input":"channel.SecretChannelName.123456789012345678",children:[]};},find:()=>[],toast(){},addHeaderButton(x){header=x;return()=>{};},openPage(){throw Error('Settings cannot open native page');},copy(s){copied.push(s);}},settings:{define(s){schema=s;return{};}},sleep:async()=>{stage=1;},onUnload(fn){cleanup=fn;}};
 vm.runInNewContext(code,{phoenix:host});
 await schema.start.onPress();schema.report.onPress();const s=copied[0],r=JSON.parse(s);
 assert.equal(r.snapshots.length,2);assert.equal(r.capabilities.node,true);assert.equal(r.capabilities.addServerListButton,false);
 assert.ok(!s.includes("SecretGuildName")&&!s.includes("SecretChannelName")&&!s.includes("123456789012345678"));
 assert.match(s,/composer\.input/);assert.equal(copied.length,1);assert.equal(r.attempts,30);assert.equal(r.errors,0);
 schema.clear.onPress();schema.report.onPress();assert.equal(JSON.parse(copied[1]).snapshots.length,0);cleanup();
});
