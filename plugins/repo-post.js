// @description Preview, copy and manually update your own repository thread post.
// @version 0.1.1
// @author MarkLong0467 (original), SunbirdPlugins contributors
// @platform android
// @permissions discord http
// @enabled false
// SPDX-License-Identifier: GPL-3.0-only
// Feature reference: https://github.com/MarkLong0467/EskimoPlugins/tree/main/plugins/repo-post
(function(){
  "use strict";
  let active=true,busy=false;
  const idOk=id=>typeof id==="string"&&/^\d{15,20}$/.test(id);
  const tick=String.fromCharCode(96);
  const safeLine=s=>s.replace(/[\r\n]/g," ").trim();
  const urlOk=s=>typeof s==="string"&&s.length<=2048&&/^https:\/\/raw\.githubusercontent\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_./-]+\/post\.json$/.test(s);
  function valid(d){
    const lines=v=>Array.isArray(v)&&v.length<=100&&v.every(s=>typeof s==="string"&&s.length<=4000);
    return d&&lines(d.header)&&(d.footer===undefined||lines(d.footer))&&Array.isArray(d.plugins)&&d.plugins.length>0&&d.plugins.length<=500&&d.plugins.every(p=>p&&typeof p.name==="string"&&p.name.length<=200&&typeof p.version==="string"&&p.version.length<=100&&typeof p.short==="string"&&p.short.length<=4000&&(p.suffix===undefined||typeof p.suffix==="string"&&p.suffix.length<=200));
  }
  function shorten(s,max){
    if(s.length<=max)return s;
    let cut=s.slice(0,max-1),space=cut.lastIndexOf(" ");
    if(space>max/2)cut=cut.slice(0,space);
    return cut.trimEnd()+"…";
  }
  function render(d,versions,limit){
    let result="";
    for(const max of [Infinity,160,100,60,30,0]){
      const rows=d.plugins.map(p=>"• **"+safeLine(p.name)+"**"+(p.suffix?" "+safeLine(p.suffix):"")+(versions&&p.version?" "+tick+safeLine(p.version).split(tick).join("")+tick:"")+(max&&p.short?": "+shorten(safeLine(p.short),max):""));
      result=[...d.header,...rows,...(d.footer||[])].join("\n");
      if(result.length<=limit)return {text:result,fits:true};
    }
    return {text:result,fits:false};
  }
  const settings=phoenix.settings.define({
    postUrl:{type:"text",title:"Public post.json URL",default:"",description:"HTTPS raw.githubusercontent.com link ending in /post.json"},
    channelId:{type:"text",title:"Thread ID",default:""},
    messageId:{type:"text",title:"Message ID",default:""},
    versions:{type:"switch",title:"Include versions",default:true},
    limit:{type:"select",title:"Character limit",default:"auto",options:[{value:"auto",label:"Account limit"},{value:"2000",label:"2000"},{value:"4000",label:"4000 (Nitro)"}]},
    preview:{type:"button",title:"Preview / copy",onPress:()=>run("preview")},
    update:{type:"button",title:"Update my post",onPress:()=>run("update")},
    restore:{type:"button",title:"Restore previous text",onPress:()=>run("restore")}
  });
  async function readOwned(channel,message,me){
    const path="/channels/"+channel+"/messages/"+message;
    const r=await phoenix.discord.get(path);
    if(!r.ok)throw Error("Message unavailable.");
    const m=r.json();
    if(m?.id!==message||m?.author?.id!==me||typeof m.content!=="string")throw Error("This post does not belong to the signed-in account.");
    return {path,content:m.content};
  }
  async function run(mode){
    if(!active||busy)return;
    busy=true;
    try{
      const channel=String(settings.channelId||""),message=String(settings.messageId||"");
      let text,me,owned;
      if(mode!=="preview"){
        if(!idOk(channel)||!idOk(message))throw Error("Set valid thread and message IDs first.");
        me=await phoenix.discord.me();
        if(!active)return;
        if(!idOk(me?.id))throw Error("No signed-in account available.");
        owned=await readOwned(channel,message,me.id);
        if(!active)return;
      }
      if(mode==="restore"){
        const backup=phoenix.storage.get("previous");
        if(!backup||backup.account!==me.id||backup.channel!==channel||backup.message!==message||typeof backup.before!=="string")throw Error("No backup for this account and post.");
        if(owned.content!==backup.after)throw Error("The post changed since the last update; refusing to overwrite it.");
        text=backup.before;
      }else{
        const url=String(settings.postUrl||"").trim();
        if(!urlOk(url))throw Error("Set a valid public GitHub raw post.json URL.");
        const res=await phoenix.fetch(url,{headers:{Accept:"application/json"}});
        if(!active)return;
        if(!res.ok)throw Error("Repository list unavailable.");
        const data=res.json();
        if(!valid(data))throw Error("Unexpected post.json format.");
        const account=me??await phoenix.discord.me();
        if(!active)return;
        const accountLimit=account?.premium_type===2?4000:2000;
        const limit=settings.limit==="2000"?2000:accountLimit;
        const result=render(data,settings.versions!==false,limit);
        if(!result.fits)throw Error("Plugin list exceeds the account character limit even without descriptions.");
        text=result.text;
      }
      if(mode==="preview"){
        const choice=await phoenix.ui.showSheet({title:"Preview · "+text.length+" characters",text,options:["Copy","Close"]});
        if(active&&choice===0)phoenix.ui.copy(text);
        return;
      }
      if(text===owned.content){phoenix.ui.toast("Post already matches.");return;}
      const choice=await phoenix.ui.showSheet({title:mode==="restore"?"Restore your post?":"Update your post?",text,options:[mode==="restore"?"Restore":"Update","Cancel"]});
      if(!active||choice!==0)return;
      const now=await phoenix.discord.me();
      if(!active)return;
      if(now?.id!==me.id)throw Error("Account changed; update cancelled.");
      if(String(settings.channelId||"")!==channel||String(settings.messageId||"")!==message)throw Error("Target changed; update cancelled.");
      const fresh=await readOwned(channel,message,me.id);
      if(!active)return;
      if(fresh.content!==owned.content)throw Error("The post changed; reopen the preview.");
      const patch=await phoenix.discord.patch(owned.path,{content:text,allowed_mentions:{parse:[]}});
      if(!active)return;
      if(!patch.ok)throw Error("Discord refused the update.");
      if(mode==="restore")phoenix.storage.delete("previous");
      else phoenix.storage.set("previous",{account:me.id,channel,message,before:owned.content,after:text});
      phoenix.ui.toast(mode==="restore"?"Previous text restored.":"Your repository post was updated.");
    }catch(e){if(active)phoenix.ui.toast(String(e?.message||"Unable to complete operation."));}
    finally{busy=false;}
  }
  phoenix.onUnload(()=>{active=false;});
})();
