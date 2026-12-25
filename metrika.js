// У прототипа нет рабочего счётчика.
(() => {
  if (!['kisello.pro', 'www.kisello.pro'].includes(location.hostname) ||
      location.pathname.startsWith('/prototype') || window.kiselloMetrics) return;

  const id = 115266560;
  const ym = window.ym = window.ym || function () {
    (ym.a = ym.a || []).push(arguments);
  };
  ym.l = Date.now();
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js';
  document.head.append(script);
  ym(id, 'init', {accurateTrackBounce: true, webvisor: false, trackLinks: false});

  const goals = new Set(['phone_click', 'max_click', 'request_open', 'callback_sent', 'estimate_sent']);
  function reach(goal) {
    if (goals.has(goal)) ym(id, 'reachGoal', goal);
  }
  window.kiselloMetrics = {reach};
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.protocol === 'tel:') reach('phone_click');
    if (link.hostname === 'max.ru') reach('max_click');
  }, true);
})();
