// @description Random animal image commands; copies a selected image link for review before sending.
// @version 0.1.0
// @author Xezjk (original), SunbirdPlugins contributors (adaptation)
// @platform android
// @permissions http
// @enabled false
// SPDX-License-Identifier: GPL-3.0-only
// Feature reference: https://github.com/xezjk/valenced-plugins/tree/main/plugins/animal-commands
(function () {
  "use strict";
  const providers = {
    dog: ["https://dog.ceo/api/breeds/image/random", "https://random.dog/woof.json"],
    cat: ["https://api.thecatapi.com/v1/images/search", "https://cataas.com/cat?json=true"],
    fox: ["https://randomfox.ca/floof/", "https://some-random-api.com/animal/fox"],
    duck: ["https://random-d.uk/api/v2/random", "https://random-d.uk/api/random"],
    shiba: ["https://dog.ceo/api/breed/shiba/images/random"],
    horse: ["https://animals.maxz.dev/api/horse/random"],
    deer: ["https://animals.maxz.dev/api/deer/random"],
    otter: ["https://api.tinyfox.dev/img.json?animal=ott"],
    bird: ["https://animals.maxz.dev/api/bird/random"],
    turtle: ["https://animals.maxz.dev/api/turtle/random"],
    sheep: ["https://animals.maxz.dev/api/sheep/random"],
    capybara: ["https://api.capy.lol/v1/capybara?json=true", "https://animals.maxz.dev/api/capybara/random"],
    bunny: ["https://animals.maxz.dev/api/rabbit/random"],
    hamster: ["https://animals.maxz.dev/api/hamster/random"]
  };
  const removers = new Map();
  let active = true;
  let busy = false;
  function validLink(s) {
    return typeof s === "string" && s.length <= 2048 &&
      /^https:\/\/[a-z0-9][a-z0-9.-]*(?::443)?(?:\/[^\s<>]*)?$/i.test(s);
  }
  function extract(data, endpoint) {
    const links = [data?.message, data?.[0]?.url, data?.image, data?.url, data?.data?.url];
    if (endpoint.startsWith("https://api.tinyfox.dev/") &&
        typeof data?.loc === "string" && /^\/(?!\/)/.test(data.loc)) {
      links.push("https://api.tinyfox.dev" + data.loc);
    }
    return links.find(validLink);
  }
  async function execute(name, _args, ctx) {
    if (!active || !ctx.channelId) return;
    if (busy) { phoenix.ui.toast("An animal image request is already in progress."); return; }
    busy = true;
    try {
      for (const endpoint of providers[name]) {
        try {
          const res = await phoenix.fetch(endpoint, {headers:{Accept:"application/json"}});
          if (!active) return;
          if (!res.ok) continue;
          const link = extract(res.json(), endpoint);
          if (!link) continue;
          phoenix.ui.copy(link);
          phoenix.ui.toast("Image URL copied. Paste into chat to preview and send.");
          return;
        } catch (_) { /* Try the next original provider. */ }
      }
      if (active) phoenix.ui.toast("No valid animal image received. Try again later.");
    } finally { busy = false; }
  }
  function configure(name, enabled) {
    if (!active) return;
    if (!enabled) {
      const remove = removers.get(name);
      if (remove) remove();
      removers.delete(name);
    } else if (!removers.has(name)) {
      removers.set(name, phoenix.commands.register({
        name, description:"Copy a random " + name + " image link",
        execute:(args,ctx)=>execute(name,args,ctx)
      }));
    }
  }
  const specs = Object.fromEntries(Object.keys(providers).map(name=>[
    "enabled_"+name, {type:"switch",title:"/"+name,default:true,onChange:value=>configure(name,value)}
  ]));
  const settings = phoenix.settings.define(specs);
  for (const name of Object.keys(providers)) configure(name, settings["enabled_"+name] !== false);
  phoenix.onUnload(()=>{ active=false; for(const remove of removers.values()) remove(); removers.clear(); });
})();
