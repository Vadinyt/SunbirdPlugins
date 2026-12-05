// @description Convert measurement units from a selected message
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/unit-converter.js; original: https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/unitConverter
const settings=phoenix.settings.define({myUnits:{type:"select",title:"Convert to",options:[{value:"both",label:"Both"},{value:"metric",label:"Metric"},{value:"imperial",label:"Imperial"}],default:"both"}});
let active=true;
const num=n=>String(Number(n.toFixed(Math.abs(n)>=100?0:Math.abs(n)>=10?1:2)));
const N="(-?\\d+(?:[.,]\\d+)?)",rules=[];
function rule(unit,to,fn,suffix){rules.push([new RegExp(N+" ?(?:"+unit+")","gi"),to,v=>num(fn(v))+" "+suffix]);}
rule("km/h\\b|kph\\b","imperial",v=>v*.621371,"mph");rule("mph\\b","metric",v=>v*1.609344,"km/h");
rule("°? ?C\\b","imperial",v=>v*9/5+32,"°F");rule("°? ?F\\b","metric",v=>(v-32)*5/9,"°C");
rule("km\\b|kilomet(?:er|re)s?\\b","imperial",v=>v*.621371,"mi");rule("mi\\b|miles?\\b","metric",v=>v*1.609344,"km");
rule("cm\\b|centimet(?:er|re)s?\\b","imperial",v=>v/2.54,"in");rule("m\\b|met(?:er|re)s?\\b","imperial",v=>v*3.28084,"ft");
rules.push([/(\d+)' ?(\d+(?:\.\d+)?)(?:"|'')?/g,"metric",(ft,inches)=>num((ft*12+inches)*2.54)+" cm"]);
rule("ft\\b|feet\\b|foot\\b","metric",v=>v*.3048,"m");rule("inch(?:es)?\\b|in\\.","metric",v=>v*2.54,"cm");
rule("kg\\b|kilos?\\b|kilograms?\\b","imperial",v=>v*2.20462,"lb");rule("lbs?\\b|pounds?\\b","metric",v=>v*.45359237,"kg");
rule("g\\b|grams?\\b","imperial",v=>v/28.349523125,"oz");rule("oz\\b|ounces?\\b","metric",v=>v*28.349523125,"g");
rule("l\\b|lit(?:er|re)s?\\b","imperial",v=>v*.264172,"US gal");rule("gal\\b|gallons?\\b","metric",v=>v*3.785411784,"L");
function conversions(text){if(typeof text!=="string"||text.length>100000)return [];const out=[],taken=[];
 for(const [re,to,fn] of rules){if(settings.myUnits!=="both"&&settings.myUnits!==to)continue;
 for(const m of text.matchAll(re)){const start=m.index,end=start+m[0].length;if(taken.some(([s,e])=>start<e&&end>s))continue;const values=m.slice(1).map(v=>Number(v.replace(",",".")));if(!values.every(Number.isFinite))continue;
 taken.push([start,end]);out.push({start,line:m[0].trim()+" = "+fn(...values)});if(out.length>=100)break;}if(out.length>=100)break;}
 return out.sort((a,b)=>a.start-b.start).map(x=>x.line);}
phoenix.ui.addMessageAction({label:"Convert Units",visible:ctx=>conversions(ctx.message?.content).length>0,async onPress(ctx){const text=conversions(ctx.message?.content).join("\n");if(!text)return;const i=await phoenix.ui.showSheet({title:"Unit conversions",text,options:["Copy","Close"]});if(active&&i===0)phoenix.ui.copy(text);}});
phoenix.onUnload(()=>{active=false;});
