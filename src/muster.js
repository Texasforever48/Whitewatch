// Pages only. Start downloading the artwork while the engine is in flight.
(() => {
  const cover = document.getElementById('muster');
  const status = cover.querySelector('span');
  const meter = cover.querySelector('progress');
  const retry = cover.querySelector('button');
  const loader = document.getElementById('loader');
  const stage = document.getElementById('stage');
  stage.inert = true;
  document.getElementById('muster-crest').src = document.querySelector('link[rel=icon]').href;
  let chinese = false;
  try { chinese = localStorage.getItem('wc6-language') === 'zh-CN'; } catch {}
  if (chinese) {
    cover.lang = 'zh-CN';
    status.textContent = '城防集结中…';
    meter.setAttribute('aria-label', '加载进度');
    retry.textContent = '重新载入';
  }
  retry.onclick = () => location.reload();
  const resources = [BG, ...ART, 'engine.js', 'game.js'];
  meter.max = resources.length;
  function failed() {
    status.textContent = chinese ? '未能载入游戏，请检查网络后重试。' : 'The game could not load. Check your connection.';
    meter.hidden = true;
    retry.hidden = false;
  }
  const watch = new MutationObserver(() => {
    if (loader.hidden) {
      stage.inert = false;
      cover.remove();
      watch.disconnect();
    } else if (loader.querySelector('b')?.textContent !== 'Whitewatch') {
      failed();
    }
  });
  watch.observe(loader, {attributes:true, attributeFilter:['hidden'], childList:true});
  for (const url of resources) {
    const script = url.endsWith('.js');
    const element = script ? document.createElement('script') : new Image();
    // Insert both scripts at once, preserving engine-before-game execution.
    if (script) element.async = false;
    element.onload = () => { meter.value++; };
    element.onerror = failed;
    element.src = url;
    if (script) document.head.append(element);
  }
})();
