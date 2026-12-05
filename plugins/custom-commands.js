// @description Create and manage local custom slash commands
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/custom-commands.js; original: https://github.com/Equicord/Equicord/tree/main/src/plugins/customCommands
const tags=Object.create(null),registered=new Map(),reserved=new Set(["tag-create","tag-delete","tags"]);
const validName=n=>/^[a-z0-9-]{1,32}$/.test(n)&&!reserved.has(n);
const saved=phoenix.storage.get("tags");
if(saved&&typeof saved==="object"&&!Array.isArray(saved)){for(const [n,v] of Object.entries(saved)){if(validName(n)&&typeof v==="string"&&v.length<=2000&&Object.keys(tags).length<100)tags[n]=v;}}
function register(name){registered.get(name)?.();registered.set(name,phoenix.commands.register({name,description:"Custom command",execute(args,ctx){const text=tags[name].replace(/\{\{args\}\}/g,()=>args.trim());if(text.length>2000){ctx.reply("Custom command result is too long.");return;}if(text.startsWith("ephemeral:")){ctx.reply(text.slice(10).trim());return;}return text;}}));}
function save(){phoenix.storage.set("tags",tags);}
for(const n of Object.keys(tags))register(n);
phoenix.commands.register({name:"tag-create",description:"Create a command: /tag-create name text",execute(args,ctx){const m=args.trim().match(/^([a-zA-Z0-9-]{1,32})\s+([\s\S]+)$/);if(!m){ctx.reply("Usage: /tag-create name text");return;}
 const n=m[1].toLowerCase();if(!validName(n)||m[2].length>2000||(!Object.hasOwn(tags,n)&&Object.keys(tags).length>=100)){ctx.reply("Invalid name or command limit reached.");return;}
 if(!registered.has(n)&&phoenix.commands.list().some(c=>c.name===n)){ctx.reply("That command already exists.");return;}
 tags[n]=m[2];save();register(n);ctx.reply("Saved /"+n);}});
phoenix.commands.register({name:"tag-delete",description:"Delete a custom command",execute(args,ctx){const n=args.trim().toLowerCase();if(!Object.hasOwn(tags,n)){ctx.reply("No such tag.");return;}delete tags[n];save();registered.get(n)?.();registered.delete(n);ctx.reply("Deleted /"+n);}});
phoenix.commands.register({name:"tags",description:"List your custom commands",execute(_,ctx){const names=Object.keys(tags).sort();ctx.reply(names.length?names.map(n=>"/"+n+": "+tags[n].slice(0,60)).join("\n").slice(0,1900):"No tags yet.");}});
