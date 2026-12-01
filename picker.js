/*
 * picker.js — choose a masjid from masjids.json and show the Athan display for it.
 *
 * This page is the display's outer frame (window.ATHAN_SHELL is set in index.html), so the
 * display sends full screen, the address bar and the tab title here, and its own reloads
 * (scheduled refreshes, "Refresh page") reload only the iframe. Full screen therefore stays on.
 *
 * Which masjid: a ?masjid= link first, then the one saved on this device, otherwise the
 * chooser is shown. ES5, no build step, like the display.
 */
(function () {
  'use strict';
  var DISPLAY = '../masjidal-athanplus-display/app.html'; // same origin (sacmusevents.github.io)
  var TZ = 'America/Los_Angeles';
  var LS_KEY = 'sacMasjid.v1';
  var OWN = /^(masjid|masjid_id|tz|name|title)=/;        // params this page sets for the display

  var list = [], current = null, frame = null;
  function $(id) { return document.getElementById(id); }

  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  }
  function byId(id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function saved() { try { return localStorage.getItem(LS_KEY) || ''; } catch (e) { return ''; } }
  function save(id) { try { localStorage.setItem(LS_KEY, id); } catch (e) { /* this visit only */ } }

  /** other params (e.g. ?now= for testing) pass through to the display */
  function passThrough() {
    return location.search.replace(/^\?/, '').split('&').filter(function (kv) { return kv && !OWN.test(kv); });
  }

  function show(m) {
    current = m;
    var q = ['masjid=' + encodeURIComponent(m.id), 'tz=' + encodeURIComponent(m.tz || TZ),
      'name=' + encodeURIComponent(m.name)].concat(passThrough()); // no title=: the bar above already names the masjid
    var qs = '?' + q.join('&');
    if (history.replaceState) history.replaceState(null, '', location.pathname + qs + location.hash);
    // a fresh iframe per masjid: nothing of the previous one's page state carries over
    if (frame) frame.parentNode.removeChild(frame);
    frame = document.createElement('iframe');
    frame.title = 'Prayer times and Athan for ' + m.name;
    frame.setAttribute('allow', 'autoplay; fullscreen; screen-wake-lock');
    frame.setAttribute('allowfullscreen', '');
    frame.src = DISPLAY + qs;
    frame.onload = function () { try { frame.contentWindow.focus(); } catch (e) { /* ignore */ } };
    $('stage').appendChild(frame);
    $('barName').textContent = m.name + (m.city ? ' · ' + m.city : '');
    $('bar').hidden = false;
    document.title = m.name + ' · Prayer Times & Athan';
    closeChooser();
  }

  /* ---------- chooser ---------- */
  function fillSelect() {
    var sel = $('masjidSelect'), groups = {}, cities = [];
    sel.innerHTML = '';
    var ph = document.createElement('option');
    ph.value = ''; ph.textContent = 'Select a masjid…'; ph.disabled = true; ph.selected = true;
    sel.appendChild(ph);
    list.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (m) {
      var c = m.city || 'Other';
      if (!groups[c]) { groups[c] = []; cities.push(c); }
      groups[c].push(m);
    });
    cities.sort(function (a, b) { return a === 'Other' ? 1 : b === 'Other' ? -1 : a.localeCompare(b); });
    cities.forEach(function (c) {
      var g = document.createElement('optgroup'); g.label = c;
      groups[c].forEach(function (m) {
        var o = document.createElement('option'); o.value = m.id; o.textContent = m.name; g.appendChild(o);
      });
      sel.appendChild(g); // grouped by city, even when there is only one
    });
  }
  function describe(m) {
    return m ? [m.address, m.city, m.zip].filter(Boolean).join(', ') : '';
  }
  function openChooser(canClose) {
    var sel = $('masjidSelect');
    if (current && byId(current.id)) sel.value = current.id;
    $('where').textContent = describe(byId(sel.value));
    $('chooserClose').hidden = !canClose;
    $('err').hidden = true;
    $('chooser').hidden = false;
    sel.focus();
  }
  function closeChooser() { $('chooser').hidden = true; if (frame) try { frame.contentWindow.focus(); } catch (e) { /* ignore */ } }
  function fail(msg) { $('err').textContent = msg; $('err').hidden = false; }

  $('masjidSelect').addEventListener('change', function () { $('where').textContent = describe(byId(this.value)); });
  $('chooserForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = byId($('masjidSelect').value);
    if (!m) { fail('Please select a masjid.'); return; }
    save(m.id);
    show(m);
  });
  $('btnChange').addEventListener('click', function () { openChooser(true); });
  $('chooserClose').addEventListener('click', closeChooser);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && !$('chooser').hidden && current) closeChooser();
  });

  /* ---------- full screen: hide the bar (page button, F11 or kiosk, installed app) ---------- */
  function applyFs() {
    var fs = !!(document.fullscreenElement || document.webkitFullscreenElement) ||
      (window.matchMedia && matchMedia('(display-mode: fullscreen)').matches) ||
      (Math.abs(innerHeight - screen.height) <= 2 && Math.abs(innerWidth - screen.width) <= 2);
    document.documentElement.classList.toggle('is-fs', fs);
  }
  document.addEventListener('fullscreenchange', applyFs);
  document.addEventListener('webkitfullscreenchange', applyFs);
  window.addEventListener('resize', applyFs);
  applyFs();

  /* ---------- start ---------- */
  function start() {
    fillSelect();
    var id = param('masjid') || param('masjid_id');
    if (id) {
      // a link wins; a masjid not in the list still works if the link names it fully
      var m = byId(id) || { id: id, name: param('name') || 'Masjid ' + id, city: '', tz: param('tz') || TZ };
      show(m);
      return;
    }
    var s = byId(saved());
    if (s) show(s); else openChooser(false);
  }
  fetch('masjids.json', { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (data) {
    list = (data || []).filter(function (m) { return m && m.id && m.name; });
    start();
  }).catch(function (e) {
    list = [];
    fillSelect();
    openChooser(false);
    fail('The masjid list could not be loaded (' + e.message + '). Check the connection and reload.');
  });
})();
