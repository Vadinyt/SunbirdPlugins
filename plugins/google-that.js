// @description Create a search link with /googlethat
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/google-that.js; original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/googleThat
const ENGINES={Google:"https://www.google.com/search?q=",Bing:"https://www.bing.com/search?q=",Yahoo:"https://search.yahoo.com/search?p=",DuckDuckGo:"https://duckduckgo.com/?q=",Baidu:"https://www.baidu.com/s?wd=",Yandex:"https://yandex.com/search/?text=",Ecosia:"https://www.ecosia.org/search?q=",Ask:"https://www.ask.com/web?q=",AOL:"https://search.aol.com/aol/search?q=",LetMeGoogleThatForYou:"https://letmegooglethat.com/?q="};
const settings=phoenix.settings.define({defaultEngine:{type:"select",title:"Search engine",options:Object.keys(ENGINES).map(value=>({value})),default:"Google"},hyperlink:{type:"switch",title:"Link query text",default:true},noEmbed:{type:"switch",title:"No embed",default:false}});
phoenix.commands.register({name:"googlethat",description:"Create a search link",execute(args,ctx){const q=args.trim();if(!q){ctx.reply("Usage: /googlethat <query>");return;}
 const url=(ENGINES[settings.defaultEngine]||ENGINES.Google)+encodeURIComponent(q);const link=settings.noEmbed?"<"+url+">":url;
 return settings.hyperlink?"["+q.replace(/[[\]\\]/g,"")+"]("+link+")":link;}});
