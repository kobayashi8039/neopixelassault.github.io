// Neo Pixel Assault — Three.js opening (round 6).
//
// A light, low-resolution voxel flyby that plays once per page load:
// starfield, a blocky FALCON-style fighter banking past the camera, a
// pixel-textured planet and a few voxel asteroids, then a title
// reveal. The renderer runs at 320x180 and is CSS-scaled with
// image-rendering: pixelated for the dot-art look.
//
// ROBUSTNESS CONTRACT: this file is decoration only. If Three.js is
// unavailable (CDN blocked / offline), WebGL context creation fails,
// the user prefers reduced motion, or anything throws, the overlay is
// removed immediately and the normal title screen shows. The game
// (game.js) never depends on this file; it also runs fine if this
// file is deleted (index.html carries a small failsafe timer too).
(function () {
  'use strict';

  var TITLE_AT = 4500; // ms: title reveal
  var END_AT = 7000;   // ms: fade out

  function removeEl(el) {
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function playOpening() {
    window.__neoOpeningStarted = true;

    var overlay = document.getElementById('opening');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'opening';
      overlay.innerHTML = '<canvas id="openingCanvas" width="320" height="180"></canvas>'
        + '<div id="openingTitle" class="opening-title">NEO PIXEL<br>ASSAULT</div>'
        + '<div class="opening-skip">TAP / KEY : SKIP</div>';
      document.body.appendChild(overlay);
    }
    var canvas = overlay.querySelector('#openingCanvas');
    var titleEl = overlay.querySelector('#openingTitle');

    var done = false;
    var raf = 0;
    var renderer = null;
    var disposables = [];

    function cleanup() {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', skip, true);
      window.removeEventListener('keydown', skip, true);
      for (var i = 0; i < disposables.length; i += 1) {
        try { if (disposables[i].dispose) disposables[i].dispose(); } catch (e) { /* ignore */ }
      }
      if (renderer) { try { renderer.dispose(); } catch (e) { /* ignore */ } }
      removeEl(overlay);
    }

    function finish(fade) {
      if (done) return;
      done = true;
      if (fade) {
        overlay.classList.add('opening-done');
        window.removeEventListener('pointerdown', skip, true);
        window.removeEventListener('keydown', skip, true);
        setTimeout(cleanup, 700);
      } else {
        cleanup();
      }
    }

    function skip() { finish(true); }

    // --- Guards first: any failure means "no opening", never a
    // black screen trapping the player.
    var reduced = false;
    try {
      reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { reduced = false; }
    if (reduced) { finish(false); return; }
    if (typeof window.THREE === 'undefined') { finish(false); return; }

    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('keydown', skip, true);

    try {
      var THREE = window.THREE;
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: false,
        alpha: false,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(1);
      renderer.setSize(320, 180, false);

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x05070f);
      var camera = new THREE.PerspectiveCamera(58, 320 / 180, 0.1, 120);
      camera.position.set(0, 0.6, 15);

      // --- Starfield (~600 points streaming toward the camera) ---
      var starCount = 600;
      var positions = new Float32Array(starCount * 3);
      for (var i = 0; i < starCount; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 90;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 55;
        positions[i * 3 + 2] = -Math.random() * 70 + 10;
      }
      var starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      var starMat = new THREE.PointsMaterial({ color: 0xaad4ff, size: 0.32 });
      var stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);
      disposables.push(starGeo, starMat);

      // --- Pixel planet (canvas-generated texture, nearest filter) ---
      var pc = document.createElement('canvas');
      pc.width = 128; pc.height = 128;
      var pctx = pc.getContext('2d');
      var pg = pctx.createRadialGradient(48, 44, 8, 64, 64, 58);
      pg.addColorStop(0, '#4a3a8f'); pg.addColorStop(0.6, '#2c1e5e'); pg.addColorStop(1, '#150d33');
      pctx.fillStyle = pg;
      pctx.beginPath(); pctx.arc(64, 64, 56, 0, Math.PI * 2); pctx.fill();
      pctx.fillStyle = 'rgba(123,77,255,0.5)';
      var blotches = [[30, 50, 16], [80, 40, 12], [52, 84, 18], [92, 78, 10], [40, 30, 8]];
      for (var b = 0; b < blotches.length; b += 1) {
        pctx.fillRect(blotches[b][0], blotches[b][1], blotches[b][2], blotches[b][2] * 0.6);
      }
      pctx.fillStyle = 'rgba(56,225,255,0.35)';
      pctx.fillRect(26, 66, 30, 5);
      pctx.fillRect(70, 52, 26, 4);
      pctx.strokeStyle = 'rgba(190,150,255,0.55)';
      pctx.lineWidth = 5;
      pctx.beginPath(); pctx.ellipse(64, 70, 62, 14, -0.3, 0, Math.PI * 2); pctx.stroke();
      var planetTex = new THREE.CanvasTexture(pc);
      if (typeof THREE.NearestFilter !== 'undefined') planetTex.magFilter = THREE.NearestFilter;
      var planetGeo = new THREE.CircleGeometry(7, 28);
      var planetMat = new THREE.MeshBasicMaterial({ map: planetTex, transparent: true });
      var planet = new THREE.Mesh(planetGeo, planetMat);
      planet.position.set(-8.5, 3.2, -16);
      scene.add(planet);
      disposables.push(planetGeo, planetMat, planetTex);

      // --- Voxel fighter (FALCON colours: slate/blue + cyan canopy) ---
      var ship = new THREE.Group();
      function box(w, h, d, color, x, y, z) {
        var g = new THREE.BoxGeometry(w, h, d);
        var m = new THREE.MeshBasicMaterial({ color: color });
        var mesh = new THREE.Mesh(g, m);
        mesh.position.set(x, y, z);
        ship.add(mesh);
        disposables.push(g, m);
        return mesh;
      }
      box(0.9, 0.9, 3.4, 0x5b6b82, 0, 0, 0);           // fuselage
      box(0.62, 0.62, 1.3, 0xaebfd4, 0, 0.02, -2.2);   // nose
      box(0.55, 0.42, 1.1, 0x37e0ff, 0, 0.42, -0.5);   // canopy
      box(4.4, 0.14, 1.1, 0x4f6cff, 0, -0.05, 0.5);    // main wing
      box(2.0, 0.12, 0.7, 0x4f6cff, 0, 0.1, 1.6);      // tail wing
      box(0.14, 0.9, 0.7, 0x5b6b82, 0, 0.45, 1.6);     // tail fin
      box(0.5, 0.5, 0.7, 0x141c30, -0.45, -0.1, 1.8);  // engine L
      box(0.5, 0.5, 0.7, 0x141c30, 0.45, -0.1, 1.8);   // engine R
      box(0.34, 0.34, 0.25, 0x42ff9e, -0.45, -0.1, 2.2); // engine glow L
      box(0.34, 0.34, 0.25, 0x42ff9e, 0.45, -0.1, 2.2);  // engine glow R
      ship.position.set(-7, -1.5, -4);
      scene.add(ship);

      // --- Voxel asteroids ---
      var rocks = [];
      for (var r = 0; r < 5; r += 1) {
        var rg = new THREE.BoxGeometry(0.7 + Math.random() * 1.1, 0.7 + Math.random() * 0.9, 0.7 + Math.random() * 1.1);
        var rm = new THREE.MeshBasicMaterial({ color: 0x2e3d55 });
        var rock = new THREE.Mesh(rg, rm);
        rock.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 8, -2 - Math.random() * 8);
        rock.rotation.set(Math.random() * 3, Math.random() * 3, 0);
        scene.add(rock);
        rocks.push(rock);
        disposables.push(rg, rm);
      }

      var start = performance.now();
      var titleShown = false;

      function animate() {
        if (done) return;
        raf = requestAnimationFrame(animate);
        var elapsed = performance.now() - start;
        var t = elapsed / 1000;

        var arr = starGeo.attributes.position.array;
        for (var i = 0; i < starCount; i += 1) {
          arr[i * 3 + 2] += 0.14;
          if (arr[i * 3 + 2] > 12) arr[i * 3 + 2] = -58;
        }
        starGeo.attributes.position.needsUpdate = true;

        // Fighter sweeps in from the left, banking, and passes by.
        var k = Math.min(1, t / 5.2);
        var ease = 1 - Math.pow(1 - k, 2);
        ship.position.x = -7 + ease * 8.5;
        ship.position.y = -1.5 + Math.sin(t * 1.3) * 0.35 + ease * 1.6;
        ship.position.z = -4 + ease * 7.5;
        ship.rotation.z = Math.sin(t * 0.9) * 0.28 - (1 - ease) * 0.5;
        ship.rotation.y = -0.35 + ease * 0.3;

        for (var j = 0; j < rocks.length; j += 1) {
          rocks[j].rotation.x += 0.003 + j * 0.0007;
          rocks[j].rotation.y += 0.004;
        }
        planet.rotation.z = t * 0.01;

        camera.position.z = 15 - Math.min(1, t / 7) * 3.2;
        camera.lookAt(0, 0.4, 0);

        if (!titleShown && elapsed >= TITLE_AT) {
          titleShown = true;
          if (titleEl) titleEl.classList.add('show');
        }
        if (elapsed >= END_AT) { finish(true); return; }
        renderer.render(scene, camera);
      }
      animate();
    } catch (err) {
      finish(false);
    }
  }

  // Replay hook (also used by the failsafe in index.html to know the
  // opening took over).
  window.__neoOpeningPlay = playOpening;

  function armReplayButton() {
    var btn = document.getElementById('replayOpening');
    if (!btn) return;
    if (typeof window.THREE === 'undefined') return; // stays hidden without Three.js
    btn.hidden = false;
    btn.addEventListener('click', function () { playOpening(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      playOpening();
      armReplayButton();
    });
  } else {
    playOpening();
    armReplayButton();
  }
})();
