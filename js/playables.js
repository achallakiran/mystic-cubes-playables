// YouTube Playables bridge: wraps the ytgame SDK so the game also runs outside YouTube (local dev).
// Inside Playables: cloud save, system audio, pause/resume, loading signals and score go through ytgame.
// Outside Playables: progress falls back to localStorage, audio is on, and the other calls do nothing.
(function (root) {
  var yt = typeof ytgame !== 'undefined' ? ytgame : null;
  var inEnv = !!(yt && yt.IN_PLAYABLES_ENV);
  var KEY = 'mystic-cubes-v1';
  var loaded = false, saving = false, pending = null;

  function safe(fn) { try { return fn(); } catch (e) { return undefined; } }
  function warn() { if (inEnv) safe(function () { yt.health.logWarning(); }); }

  var PB = {
    inEnv: inEnv,
    firstFrameReady: function () { if (yt) safe(function () { yt.game.firstFrameReady(); }); },
    gameReady: function () { if (yt) safe(function () { yt.game.gameReady(); }); },

    // Resolves with the saved string ('' when nothing saved). Saving is only enabled after a successful load,
    // so a failed load can never overwrite the player's cloud save.
    loadData: function () {
      if (!inEnv) {
        loaded = true;
        return Promise.resolve(safe(function () { return localStorage.getItem(KEY); }) || '');
      }
      function attempt() { return yt.game.loadData(); }
      return attempt().catch(function () { warn(); return attempt(); }).then(
        function (s) { loaded = true; return s || ''; },
        function () { warn(); return ''; }
      );
    },
    // Serialised writes: at most one saveData in flight, the latest state wins.
    save: function (str) {
      if (!loaded) return;
      if (!inEnv) { safe(function () { localStorage.setItem(KEY, str); }); return; }
      if (saving) { pending = str; return; }
      saving = true;
      yt.game.saveData(str).catch(warn).then(function () {
        saving = false;
        if (pending !== null) { var p = pending; pending = null; PB.save(p); }
      });
    },

    isAudioEnabled: function () {
      if (!inEnv) return true;
      var v = safe(function () { return yt.system.isAudioEnabled(); });
      return v !== false;
    },
    onAudioEnabledChange: function (cb) { if (inEnv) safe(function () { yt.system.onAudioEnabledChange(cb); }); },
    onPause: function (cb) { if (inEnv) safe(function () { yt.system.onPause(cb); }); },
    onResume: function (cb) { if (inEnv) safe(function () { yt.system.onResume(cb); }); },

    sendScore: function (n) {
      if (!inEnv) return;
      n = Math.max(0, Math.floor(n));
      safe(function () { yt.engagement.sendScore({ value: n }).catch(warn); });
    }
  };

  if (inEnv) {
    root.addEventListener('error', function () { safe(function () { yt.health.logError(); }); });
    root.addEventListener('unhandledrejection', function () { safe(function () { yt.health.logError(); }); });
  }
  root.PB = PB;
})(window);
