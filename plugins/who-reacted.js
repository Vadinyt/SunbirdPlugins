// @description View people who reacted to a message, on demand from its action menu.
// @version 0.1.0
// @author Palm (original), SunbirdPlugins contributors
// @platform android
// @permissions discord
// @enabled false
// SPDX-License-Identifier: GPL-3.0-only
// Feature reference: https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/who-reacted
(function(){
  "use strict";
  let active=true,busy=false;
  const idOk=id=>typeof id==="string"&&/^\d{15,20}$/.test(id);
  const settings=phoenix.settings.define({
    maxReactions:{type:"number",title:"Maximum distinct reactions",default:20,description:"Skip messages with more distinct reactions."},
    maxUsers:{type:"number",title:"Maximum users per request",default:25,description:"One selected reaction, up to 100 users."}
  });
  const bound=(value,defaultValue,max)=>typeof value==="number"&&Number.isFinite(value)?Math.min(max,Math.max(1,Math.floor(value))):defaultValue;
  function choices(message){
    if(!Array.isArray(message?.reactions)||message.reactions.length>bound(settings.maxReactions,20,20))return [];
    const items=[];
    for(const r of message.reactions){
      const emoji=r?.emoji;
      if(typeof emoji?.name!=="string"||!emoji.name||emoji.name.length>128||emoji.id!=null&&!idOk(emoji.id))continue;
      const key=emoji.id?emoji.name+":"+emoji.id:emoji.name;
      const normal=r.count_details?.normal??r.count;
      const burst=r.count_details?.burst??0;
      if(Number.isFinite(normal)&&normal>0)items.push({label:emoji.name+" · "+normal, key,type:0,count:normal});
      if(Number.isFinite(burst)&&burst>0)items.push({label:emoji.name+" · Super reaction · "+burst,key,type:1,count:burst});
    }
    return items;
  }
  const remove=phoenix.ui.addMessageAction({
    label:"Who reacted?",
    visible:ctx=>choices(ctx.message).length>0,
    async onPress(ctx){
      if(!active||busy||!idOk(ctx.channelId)||!idOk(ctx.messageId))return;
      const options=choices(ctx.message);
      if(!options.length)return;
      busy=true;
      try{
        const picked=await phoenix.ui.choose({title:"Choose a reaction",options:options.map(x=>x.label)});
        if(!active||!Number.isInteger(picked)||picked<0||picked>=options.length)return;
        const item=options[picked],limit=bound(settings.maxUsers,25,100);
        const path="/channels/"+ctx.channelId+"/messages/"+ctx.messageId+"/reactions/"+encodeURIComponent(item.key)+"?limit="+limit+"&type="+item.type;
        const res=await phoenix.discord.get(path);
        if(!active)return;
        if(!res.ok){phoenix.ui.toast(res.status===429?"Rate limited. Try again later.":"Reaction list unavailable.");return;}
        const users=res.json();
        if(!Array.isArray(users))throw Error("Unexpected reaction response");
        const names=users.slice(0,limit).map(u=>typeof u?.username==="string"? (typeof u.global_name==="string"&&u.global_name?u.global_name+" (@"+u.username+")":"@"+u.username):null).filter(Boolean);
        const shown=names.length;
        await phoenix.ui.showSheet({title:item.label,text:shown?"Showing "+shown+" of "+item.count+" reported reactions\n\n"+names.join("\n"):"No users returned.",options:["Close"]});
      }catch(_){if(active)phoenix.ui.toast("Unable to load reaction users.");}
      finally{busy=false;}
    }
  });
  phoenix.onUnload(()=>{active=false;remove();});
})();
