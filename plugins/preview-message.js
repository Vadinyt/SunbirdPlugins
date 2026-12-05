// @description Preview message text locally via /preview
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// @permissions messages
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/preview-message.js; original: https://github.com/Equicord/Equicord/tree/main/src/plugins/previewMessage
phoenix.commands.register({name:"preview",description:"Preview a message only for yourself",execute(args,ctx){
 if(!args.trim()){ctx.reply("Usage: /preview <message>");return;}
 if(ctx.channelId)phoenix.messages.addLocal(ctx.channelId,args,{author:"Preview"});
}});
