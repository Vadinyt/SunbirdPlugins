// @description View and copy readable Base64 text in a selected message
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/decode-base64.js; original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/baseDecoder
const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
let active=true;
function decode(token){
 const s=token.replace(/-/g,"+").replace(/_/g,"/").replace(/=+$/,"");
 if(s.length%4===1||s.length>24000)return null;
 let buffer=0,bits=0;const bytes=[];
 for(const ch of s){const v=alphabet.indexOf(ch);if(v<0)return null;buffer=(buffer<<6|v)&0xffffff;bits+=6;if(bits>=8){bits-=8;bytes.push((buffer>>bits)&255);}}
 if(bits&&(buffer&((1<<bits)-1)))return null;
 let out="",i=0;
 const cont=()=>{const b=bytes[i++];if(b===undefined||(b&192)!==128)throw Error("Invalid UTF-8");return b&63;};
 try{while(i<bytes.length){const b=bytes[i++];let cp,min;
 if(b<128){cp=b;min=0;}else if(b>=194&&b<224){cp=((b&31)<<6)|cont();min=128;}else if(b>=224&&b<240){cp=((b&15)<<12)|(cont()<<6)|cont();min=2048;}else if(b>=240&&b<245){cp=((b&7)<<18)|(cont()<<12)|(cont()<<6)|cont();min=65536;}else return null;
 if(cp<min||cp>0x10ffff||(cp>=0xd800&&cp<=0xdfff)||cp<32&&cp!==9&&cp!==10&&cp!==13)return null;out+=String.fromCodePoint(cp);}
 }catch(_){return null;}return out||null;
}
function decodeAll(content){if(typeof content!=="string"||content.length>100000)return [];const found=new Set();
 for(const [token] of content.matchAll(/[A-Za-z0-9+/_-]{6,}={0,2}/g)){if(/^[A-Za-z]+$|^\d+$/.test(token))continue;const text=decode(token);if(text)found.add(text);if(found.size>=30)break;}
 return [...found];}
phoenix.ui.addMessageAction({label:"Decode Base64",visible:ctx=>decodeAll(ctx.message?.content).length>0,async onPress(ctx){const text=decodeAll(ctx.message?.content).join("\n\n");if(!text)return phoenix.ui.toast("No readable Base64.");const i=await phoenix.ui.showSheet({title:"Decoded Base64",text,monospace:true,options:["Copy","Close"]});if(active&&i===0)phoenix.ui.copy(text);}});
phoenix.onUnload(()=>{active=false;});
