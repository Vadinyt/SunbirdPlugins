// @description Copy a message author's profile URL
// @version 1.0.1
// @author Equicord contributors (Equibird port; Android adaptation by SunbirdPlugins contributors)
// @platform android
// @enabled false
// SPDX-License-Identifier: GPL-3.0-or-later
// Based on uploaded plugins/copy-user-urls.js; original: https://github.com/Equicord/Equicord/tree/main/src/plugins/copyUserURLs
phoenix.ui.addMessageAction({label:"Copy User URL",icon:"res://ic_mana_id",visible:ctx=>/^\d{15,20}$/.test(ctx.message?.author?.id??""),onPress(ctx){const id=ctx.message?.author?.id;if(!/^\d{15,20}$/.test(id??""))return;phoenix.ui.copy("<https://discord.com/users/"+id+">");phoenix.ui.toast("Copied user URL");}});
