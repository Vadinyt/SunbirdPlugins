// @description Read-only information about the server of the current channel.
// @version 0.1.0
// @author MarkLong0467, fshin (original idea), SunbirdPlugins contributors
// @platform android
// @permissions discord
// @enabled false
// SPDX-License-Identifier: GPL-3.0-only
// Feature reference: https://github.com/MarkLong0467/EskimoPlugins/tree/main/plugins/server-info
(function(){
  "use strict";
  let active=true, busy=false;
  const idOk=id=>typeof id==="string" && /^\d{15,20}$/.test(id);
  const known=v=>typeof v==="string" || (typeof v==="number"&&Number.isFinite(v)) ? String(v) : "Unavailable";
  const count=v=>Array.isArray(v)?String(v.length):"Unavailable";
  const labels=(v,ls)=>Number.isInteger(v)&&v>=0&&v<ls.length?ls[v]:"Unavailable";
  const date=id=>{try{return new Date(Number(BigInt(id)>>22n)+1420070400000).toISOString().slice(0,10);}catch(_){return "Unavailable";}};
  async function get(path){
    const res=await phoenix.discord.get(path);
    if(!res.ok) throw Error("HTTP "+res.status);
    return res.json();
  }
  async function show(_args,ctx){
    if(!active||busy)return;
    if(!idOk(ctx.channelId)){phoenix.ui.toast("Open a server channel first.");return;}
    busy=true;
    try{
      const ch=await get("/channels/"+ctx.channelId);
      if(!active)return;
      if(!idOk(ch?.guild_id)){phoenix.ui.toast("This channel is not in a server.");return;}
      const id=ch.guild_id;
      const g=await get("/guilds/"+id+"?with_counts=true");
      if(!active)return;
      if(g?.id!==id)throw Error("Unexpected server response");
      let channels=null;
      try{channels=await get("/guilds/"+id+"/channels");}catch(_){}
      if(!active)return;
      const stats=[
        "Members (approx.): "+known(g.approximate_member_count??g.member_count),
        "Online (approx.): "+known(g.approximate_presence_count),
        "Roles: "+count(g.roles),"Emojis: "+count(g.emojis),"Stickers: "+count(g.stickers),
        "Channels returned: "+count(channels)
      ];
      if(Array.isArray(channels)){
        const types={0:"Text",2:"Voice",4:"Categories",5:"Announcement",13:"Stage",15:"Forum",16:"Media"};
        for(const [type,label] of Object.entries(types)){
          stats.push(label+": "+channels.filter(c=>c?.type===Number(type)).length);
        }
      }
      const sections=[
        {type:"text",title:"Server",text:known(g.name)+(typeof g.description==="string"&&g.description?"\n"+g.description:"")},
        {type:"text",title:"Statistics",text:stats.join("\n")},
        {type:"text",title:"Boosts",text:"Level: "+known(g.premium_tier)+"\nBoosts: "+known(g.premium_subscription_count)},
        {type:"text",title:"Details",text:["Created: "+date(id),"Owner ID: "+known(g.owner_id),"Language: "+known(g.preferred_locale),"Verification: "+labels(g.verification_level,["None","Low","Medium","High","Highest"]),"Default notifications: "+labels(g.default_message_notifications,["All messages","Only mentions"]),"Explicit media filter: "+labels(g.explicit_content_filter,["Off","Members without roles","All members"]),"Moderator 2FA: "+labels(g.mfa_level,["Off","Required"]),"Member limit: "+known(g.max_members)].join("\n")},
        {type:"text",title:"Features",text:Array.isArray(g.features)?g.features.filter(x=>typeof x==="string").join("\n")||"None listed":"Unavailable"}
      ];
      const buttons=[{label:"Copy server ID",onPress:()=>{if(active)phoenix.ui.copy(id);}}];
      if(typeof g.vanity_url_code==="string"&&/^[a-zA-Z0-9-]+$/.test(g.vanity_url_code))buttons.push({label:"Copy vanity link",onPress:()=>{if(active)phoenix.ui.copy("https://discord.gg/"+g.vanity_url_code);}});
      for(const [field,kind,label] of [["icon","icons","Copy icon URL"],["banner","banners","Copy banner URL"],["splash","splashes","Copy invite background URL"]]){
        const hash=g[field];
        if(typeof hash==="string"&&/^(?:a_)?[a-f0-9]+$/i.test(hash))buttons.push({label,onPress:()=>{if(active)phoenix.ui.copy("https://cdn.discordapp.com/"+kind+"/"+id+"/"+hash+(hash.startsWith("a_")?".gif":".png")+"?size=1024");}});
      }
      sections.push({type:"buttons",title:"Links",buttons});
      phoenix.ui.openPage({title:"Server Info",sections});
    }catch(_){if(active)phoenix.ui.toast("Server information unavailable or not permitted.");}
    finally{busy=false;}
  }
  const remove=phoenix.commands.register({name:"serverinfo",description:"View information about the current server",execute:show});
  phoenix.onUnload(()=>{active=false;remove();});
})();
