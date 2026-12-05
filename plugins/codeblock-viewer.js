// @description Open fenced code blocks in Phoenix's highlighted viewer; copy raw code.
// @version 0.1.0
// @author Palm (original), SunbirdPlugins contributors
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-only
// Feature reference: https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/shiki-codeblocks
// This adaptation does not contain Shiki or patch inline rendering.
(function(){
  "use strict";
  let active=true,busy=false;
  const settings=phoenix.settings.define({highlight:{type:"switch",title:"Syntax highlighting",default:true}});
  const fence=String.fromCharCode(96);
  function blocks(content){
    if(typeof content!=="string"||content.length>100000)return [];
    const result=[];
    let current=null;
    for(const line of content.replace(/\r\n/g,"\n").split("\n")){
      const trimmed=line.replace(/^ {0,3}/,"");
      let n=0;
      while(trimmed[n]===fence)n++;
      if(!current){
        if(n>=3&&!trimmed.slice(n).includes(fence))current={n,lang:trimmed.slice(n).trim().slice(0,60),lines:[]};
      }else if(n>=current.n&&trimmed.slice(n).trim()===""){
        result.push({lang:current.lang,code:current.lines.join("\n")});
        current=null;
        if(result.length>=30)break;
      }else current.lines.push(line);
    }
    return result;
  }
  const remove=phoenix.ui.addMessageAction({
    label:"View code blocks",
    visible:ctx=>blocks(ctx.message?.content).length>0,
    async onPress(ctx){
      if(!active||busy)return;
      const found=blocks(ctx.message?.content);
      if(!found.length)return;
      busy=true;
      try{
        const i=found.length===1?0:await phoenix.ui.choose({title:"Select code block",options:found.map((b,i)=>"Block "+(i+1)+(b.lang?" · "+b.lang:"")+" · "+b.code.length+" characters")});
        if(!active||!Number.isInteger(i)||i<0||i>=found.length)return;
        const block=found[i];
        const action=await phoenix.ui.showSheet({title:block.lang||"Code",text:block.code,monospace:true,highlight:settings.highlight!==false,options:["Copy code","Close"]});
        if(active&&action===0){phoenix.ui.copy(block.code);phoenix.ui.toast("Code copied.");}
      }catch(_){if(active)phoenix.ui.toast("Unable to open code viewer.");}
      finally{busy=false;}
    }
  });
  phoenix.onUnload(()=>{active=false;remove();});
})();
