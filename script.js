/* METTEORO — reproductor de escenas del caso (sin librerías) */
(function () {
  'use strict';

  var player = document.getElementById('storyPlayer');
  if (!player) return;

  var scenes = Array.prototype.slice.call(player.querySelectorAll('.scene'));
  var captions = Array.prototype.slice.call(player.querySelectorAll('.caption-item'));
  var dots = Array.prototype.slice.call(player.querySelectorAll('.dot-btn'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.scene-link'));
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var playBtn = document.getElementById('playBtn');
  var replayBtn = document.getElementById('replayBtn');
  var live = document.getElementById('storyLive');
  var counter = document.getElementById('sceneCounter');
  var total = scenes.length;
  var DURATION = 7000;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var index = 0;
  var playing = !reduced;
  var visible = false;
  var timer = null;

  var titles = scenes.map(function (scene) {
    var label = scene.getAttribute('aria-label') || '';
    var parts = label.split(':');
    return parts.length > 1 ? parts[1].trim() : ('Escena ' + scene.getAttribute('data-scene'));
  });

  function clearTimer() {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function atLast() {
    return index === total - 1;
  }

  function updatePlayButton() {
    if (!playBtn) return;
    var use = playBtn.querySelector('use');
    var label = playBtn.querySelector('.play-label');
    var text;
    var icon;
    if (playing) {
      text = 'Pausar';
      icon = '#i-pause';
    } else if (atLast()) {
      text = 'Reproducir';
      icon = '#i-replay';
    } else {
      text = 'Reproducir';
      icon = '#i-play';
    }
    if (label) label.textContent = text;
    if (use) use.setAttribute('href', icon);
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    playBtn.setAttribute('aria-label', text);
  }

  function render() {
    scenes.forEach(function (scene, i) {
      scene.classList.toggle('is-active', i === index);
    });
    captions.forEach(function (caption, i) {
      caption.classList.toggle('is-active', i === index);
    });
    dots.forEach(function (dot, i) {
      var active = i === index;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
      dot.tabIndex = active ? 0 : -1;
    });
    links.forEach(function (link, i) {
      var active = i === index;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = atLast();
    if (counter) counter.textContent = (index + 1) + ' / ' + total;
    if (live) live.textContent = 'Escena ' + (index + 1) + ' de ' + total + ': ' + titles[index];
  }

  function schedule() {
    clearTimer();
    if (!playing || !visible || reduced || atLast()) return;
    timer = window.setTimeout(function () {
      goTo(index + 1);
    }, DURATION);
  }

  function goTo(next) {
    var target = Math.max(0, Math.min(total - 1, next));
    index = target;
    if (atLast() && playing) {
      playing = false;
    }
    render();
    updatePlayButton();
    schedule();
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      goTo(index - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      goTo(index + 1);
    });
  }

  if (playBtn) {
    playBtn.addEventListener('click', function () {
      if (!playing && atLast()) {
        index = 0;
        playing = true;
        render();
      } else {
        playing = !playing;
      }
      updatePlayButton();
      schedule();
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      index = 0;
      playing = !reduced;
      render();
      updatePlayButton();
      schedule();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-goto]'), function (el) {
    el.addEventListener('click', function () {
      var target = parseInt(el.getAttribute('data-goto'), 10) - 1;
      if (isNaN(target)) return;
      goTo(target);
    });
  });

  player.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(index + 1);
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      clearTimer();
    } else {
      schedule();
    }
  });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible = entry.isIntersecting;
      });
      schedule();
    }, { threshold: 0.35 });
    observer.observe(player);
  } else {
    visible = true;
  }

  render();
  updatePlayButton();
  schedule();
})();
