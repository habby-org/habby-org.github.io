(() => {
  const appPackage = "dev.yjyoon.habby";
  const userAgent = navigator.userAgent || "";
  const message = document.querySelector("#message");
  const openApp = document.querySelector("#open-app");
  const fallback = document.querySelector("#fallback");

  // Since iPadOS 13, Safari can identify itself as Macintosh. Touch points distinguish an iPad
  // from a Mac.
  const isIOS = /iPhone|iPad|iPod/i.test(userAgent)
    || (/Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(userAgent);
  const code = new URLSearchParams(window.location.search).get("code")?.trim();

  if (!code) {
    openApp.href = "/intro/";
    openApp.textContent = "Habby の紹介を見る";
    message.textContent = "イベントのリンクを確認できませんでした。もう一度リンクを開いてください。";
    return;
  }

  // The web app shows the same screen, for everyone who does not have the app.
  const encodedCode = encodeURIComponent(code);
  const webUrl = `${window.location.origin}/?share=${encodedCode}`;

  // With the app installed, iOS opens it without loading this page, so a browser that gets here
  // has no app to hand the link to. Trying anyway would show an error to everyone without it. The
  // exception is a browser inside another app, which may keep the link to itself: whether habby is
  // installed cannot be told from there, so the reader is given both ways on.
  const isInAppBrowser = !/Safari\//i.test(userAgent)
    || /Line\/|KAKAOTALK|NAVER|FBAN|FBAV|Instagram/i.test(userAgent);
  if (!isAndroid && !(isIOS && isInAppBrowser)) {
    // Replaced rather than followed, so that going back does not return here and be sent on again.
    window.location.replace(webUrl);
    return;
  }

  // On Android the browser itself chooses: the app if it is installed, the web app if not.
  const appUrl = isAndroid
    ? `intent://share?code=${encodedCode}`
      + `#Intent;scheme=habby;package=${appPackage};`
      + `S.browser_fallback_url=${encodeURIComponent(webUrl)};end`
    : `habby://share?code=${encodedCode}`;

  message.textContent = "アプリをお持ちでない場合は、ブラウザでそのまま確認できます。";
  openApp.href = appUrl;
  fallback.style.display = "inline-block";
  fallback.href = webUrl;
  fallback.textContent = "ブラウザで続ける";

  // Coming back from the web app lands here again. Sending the reader on would trap them.
  if (performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;

  // Never followed by a timed redirect: on iOS a confirmation can leave this page visible while the
  // reader decides, and a timer would take it away. The buttons are there for in-app browsers that
  // refuse to leave without a tap.
  window.setTimeout(() => {
    window.location.href = appUrl;
  }, 50);
})();
