// @description Convert backticked clock times and /timestamp to Discord timestamps
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// @permissions messages
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/send-timestamps.js; original: https://github.com/Equicord/Equicord/tree/main/src/plugins/sendTimestamps
const settings=phoenix.settings.define({replaceMessageContents:{type:"switch",title:"Replace clock times",default:true}});
const formats=new Set(["R","t","T","d","D","f","F","s","S"]);
function parseClock(raw){const m=raw.slice(1,-1).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);if(!m)return raw;
 let h=Number(m[1]),min=Number(m[2]);if(m[3]){if(h<1||h>12)return raw;h=h%12+(m[3].toUpperCase()==="PM"?12:0);}
 if(h>23||min>59)return raw;const d=new Date();d.setHours(h,min,0,0);if(d.getTime()<Date.now())d.setDate(d.getDate()+1);return "<t:"+Math.floor(d.getTime()/1000)+":t>";}
const tick=String.fromCharCode(96),regex=new RegExp(tick+"\\d{1,2}:\\d{2} ?(?:AM|PM)?"+tick,"gi");
phoenix.messages.onSend(text=>{if(!settings.replaceMessageContents||typeof text!=="string"||text.startsWith("/")||text.includes(tick.repeat(3)))return;const out=text.replace(regex,parseClock);if(out!==text)return out;});
phoenix.commands.register({name:"timestamp",description:"Create a Discord timestamp: /timestamp 2026-12-24 18:00 R",execute(args,ctx){
 const parts=args.trim().split(/\s+/),format=formats.has(parts.at(-1))?parts.pop():"f",when=parts.join(" ");
 const time=when?new Date(when.replace(" ","T")).getTime():Date.now();if(!Number.isFinite(time)){ctx.reply("Invalid date. Try YYYY-MM-DD HH:MM.");return;}
 const markup="<t:"+Math.floor(time/1000)+":"+format+">";phoenix.ui.copy(markup);ctx.reply(markup+" · "+tick+markup+tick+" (copied)");
}});
