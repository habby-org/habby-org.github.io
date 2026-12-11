(() => {
  const appStoreUrl = "https://apps.apple.com/jp/app/habby/id6790799084";
  const playStoreUrl = "https://play.google.com/store/apps/details?id=dev.yjyoon.habby";
  const userAgent = navigator.userAgent || "";
  const message = document.querySelector("#message");
  const openApp = document.querySelector("#open-app");
  const fallback = document.querySelector("#fallback");

  const isIOS = /iPhone|iPad|iPod/i.test(userAgent)
    || (/Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(userAgent);
  const code = new URLSearchParams(window.location.search).get("code")?.trim();
  const destination = isIOS ? appStoreUrl : isAndroid ? playStoreUrl : null;

  if (!destination || !code) {
    openApp.href = "/intro/";
    openApp.textContent = "habby の紹介を見る";
    message.textContent = "スマートフォンで開くと、habby アプリでイベントを確認できます。";
    return;
  }

  const encodedCode = encodeURIComponent(code);
  const customSchemeUrl = `habby://share?code=${encodedCode}`;
  const appUrl = isAndroid
    ? `intent://share?code=${encodedCode}`
      + `#Intent;scheme=habby;package=dev.yjyoon.habby;`
      + `S.browser_fallback_url=${encodeURIComponent(playStoreUrl)};end`
    : customSchemeUrl;

  fallback.style.display = "inline-block";
  fallback.href = destination;
  fallback.textContent = isIOS ? "App Storeでダウンロード" : "Google Playでダウンロード";
  openApp.href = appUrl;

  // Verified links normally open before this page is shown. This is a fallback for in-app
  // browsers that consume the HTTPS link instead of handing it to the operating system.
  window.setTimeout(() => {
    window.location.href = appUrl;
  }, 50);
})();
