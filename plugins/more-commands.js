// @description Local utility commands: choices, dice, coin, random numbers and Morse
// @version 0.1.0
// @author Equicord contributors (Equibird port); SunbirdPlugins Android recreation
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Original feature: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/moreCommands
(function(){
"use strict";
const pick=a=>a[Math.floor(Math.random()*a.length)],morse={A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..",0:"-----",1:".----",2:"..---",3:"...--",4:"....-",5:".....",6:"-....",7:"--...",8:"---..",9:"----."," ":"/"};
const reverse=Object.fromEntries(Object.entries(morse).map(([k,v])=>[v,k]));
const cmds={
 choose:a=>{const x=a.split(",").map(s=>s.trim()).filter(Boolean);return x.length?"Choice: "+pick(x):"Usage: /choose a, b, c";},
 rolldice:a=>{const n=a.trim()?Number(a):6;return Number.isSafeInteger(n)&&n>=2&&n<=1000000?"Rolled "+(Math.floor(Math.random()*n)+1)+"/"+n:"Use 2–1000000 sides.";},
 flipcoin:()=>pick(["Heads","Tails"]),ask:a=>a.trim()?pick(["Yes","No","Maybe","Ask again later"]):"Enter a question.",
 randomnumber:a=>{const [x,y,...rest]=a.trim().split(/\s+/).map(Number);return !rest.length&&Number.isSafeInteger(x)&&Number.isSafeInteger(y)&&x<=y&&y-x<=1000000000?String(x+Math.floor(Math.random()*(y-x+1))):"Usage: /randomnumber min max";},
 gettime:()=>new Date().toLocaleString(),mock:a=>Array.from(a,(c,i)=>i%2?c.toUpperCase():c.toLowerCase()).join(""),
 morse:a=>/^[.\-/\s]+$/.test(a.trim())?a.trim().split(/\s+/).map(x=>reverse[x]??"?").join(""):Array.from(a.toUpperCase(),c=>morse[c]??"?").join(" ")
};
for(const [name,fn] of Object.entries(cmds))phoenix.commands.register({name,description:"Local utility: "+name,execute(args,c){const out=fn(args.slice(0,1000));c.reply(out.slice(0,1900));}});
})();
