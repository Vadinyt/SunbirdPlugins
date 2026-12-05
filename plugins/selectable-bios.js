// @description Copy a user's visible profile bio from a dedicated profile tab.
// @version 0.1.0
// @author Loki-vtx (original), SunbirdPlugins contributors (adaptation)
// @platform android
// @permissions discord
// @enabled false
// SPDX-License-Identifier: GPL-3.0-only
// Feature reference: https://github.com/Valenced/valenced-community-plugins/tree/main/plugins/selectable-bios
(function () {
  "use strict";
  let active = true;
  const remove = phoenix.ui.addProfileTab({
    title: "Bio",
    async render(ctx) {
      const id = ctx.userId;
      if (!id || !/^\d{17,20}$/.test(id)) return [{type:"text",text:"Profile unavailable."}];
      try {
        const response = await phoenix.discord.get("/users/" + id + "/profile");
        if (!active) return [];
        if (!response.ok) return [{type:"text",text:"Bio is not available for this profile."}];
        const data = response.json();
        const bio = data?.user_profile?.bio ?? data?.user?.bio;
        if (typeof bio !== "string" || !bio.trim()) return [{type:"text",text:"No public bio."}];
        return [
          {type:"text",title:"About Me",text:bio},
          {type:"button",label:"Copy bio",onPress:()=>{if(active){phoenix.ui.copy(bio);phoenix.ui.toast("Bio copied.");}}}
        ];
      } catch (_) {
        return active ? [{type:"text",text:"Unable to load bio."}] : [];
      }
    }
  });
  phoenix.onUnload(()=>{active=false;remove();});
})();
