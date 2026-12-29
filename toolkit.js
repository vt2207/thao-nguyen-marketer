/* Keep the local software logo in sync with editable labels. Unknown names are
   displayed as text only instead of retaining an incorrect brand mark. */
(function(){
  "use strict";
  const logos = {
  "google analytics 4": "assets/tool-logos/google-analytics.svg",
  "power bi": "assets/tool-logos/microsoft-power-bi.svg",
  "looker studio": "assets/tool-logos/looker-studio.png",
  "google tag manager": "assets/tool-logos/google-tag-manager.svg",
  "google search console": "assets/tool-logos/google-search-console.svg",
  "semrush": "assets/tool-logos/semrush.svg",
  "ahrefs": "assets/tool-logos/ahrefs.png",
  "wordpress": "assets/tool-logos/wordpress-icon.svg",
  "adobe experience manager": "assets/tool-logos/adobe-icon.svg",
  "vtex": "assets/tool-logos/vtex.svg",
  "shopify": "assets/tool-logos/shopify.svg",
  "lazada": "assets/tool-logos/lazada.png",
  "shopee": "assets/tool-logos/shopee.svg",
  "google ads": "assets/tool-logos/google-ads.svg",
  "meta business suite": "assets/tool-logos/meta-icon.svg",
  "mailchimp": "assets/tool-logos/mailchimp-icon.svg",
  "hootsuite": "assets/tool-logos/hootsuite-icon.svg",
  "facebook": "assets/tool-logos/facebook.svg",
  "instagram": "assets/tool-logos/instagram-icon.svg",
  "tiktok": "assets/tool-logos/tiktok-icon.svg",
  "youtube": "assets/tool-logos/youtube-icon.svg",
  "jira": "assets/tool-logos/jira.svg",
  "confluence": "assets/tool-logos/confluence.svg",
  "asana": "assets/tool-logos/asana-icon.svg",
  "trello": "assets/tool-logos/trello.svg",
  "canva": "assets/tool-logos/canva.png",
  "adobe premiere pro": "assets/tool-logos/adobe-premiere.svg",
  "capcut": "assets/tool-logos/capcut.png",
  "ga4": "assets/tool-logos/google-analytics.svg",
  "gtm": "assets/tool-logos/google-tag-manager.svg",
  "gsc": "assets/tool-logos/google-search-console.svg",
  "aem": "assets/tool-logos/adobe-icon.svg",
  "adobe-based cms": "assets/tool-logos/adobe-icon.svg",
  "premiere pro": "assets/tool-logos/adobe-premiere.svg",
  "meta ads": "assets/tool-logos/meta-icon.svg"
};
  function sync(){
    document.querySelectorAll(".toolkit-unified .tool-list li").forEach(item=>{
      const label=item.querySelector(".tool-name"),box=item.querySelector(".software-logo"),img=box?.querySelector("img");
      if(!label||!box||!img)return;
      if(img.hasAttribute("data-media-custom")){box.hidden=false;return}
      const path=logos[label.textContent.trim().toLowerCase()];
      if(!Object.prototype.hasOwnProperty.call(logos,label.textContent.trim().toLowerCase())||!path){box.hidden=true;return}
      if(img.getAttribute("src")!==path)img.setAttribute("src",path);
      box.hidden=false;
    });
  }
  document.addEventListener("portfolio:content-updated",sync);
  sync();
})();
