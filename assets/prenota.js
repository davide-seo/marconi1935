// Stima da listino e passaggio a Kross, WhatsApp o email. Nessun dato lascia il browser finché non si preme un bottone.
(function () {
  var f = document.getElementById('stima'); if (!f) return;
  var D = JSON.parse(document.getElementById('listino').textContent), T = D.t, $ = function (id) { return document.getElementById(id); };
  var arr = $('arrivo'), par = $('partenza'), out = $('conto'), G = 864e5;
  var iso = function (d) { return d.toISOString().slice(0, 10); }, data = function (s) { return new Date(s + 'T12:00:00Z'); };
  var oggi = new Date(), o = iso(new Date(Date.UTC(oggi.getFullYear(), oggi.getMonth(), oggi.getDate(), 12)));
  arr.min = o; par.min = iso(new Date(data(o).getTime() + G));
  var q = new URLSearchParams(location.search);
  if (q.get('camera')) { var r = f.querySelector('[name=camera][value="' + q.get('camera').replace(/[^a-z]/g, '') + '"]'); if (r) r.checked = true; }
  var eur = function (n) { return D.lang === 'en' ? '€' + n : n + ' €'; };
  var gg = function (s) { return data(s).toLocaleDateString(D.lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
  function pasqua(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1, 12)); }
  function notti(a, b) { var v = []; for (var t = data(a).getTime(); t < data(b).getTime(); t += G) v.push(new Date(t)); return v; }
  function prezzo(d, i) { var k = iso(d).slice(5); for (var x = 0; x < D.listino.length; x++) if (k >= D.listino[x][0] && k <= D.listino[x][1]) return D.listino[x][2 + i]; return 0; }
  function festa(d) { var k = iso(d).slice(5), p = pasqua(d.getUTCFullYear()); return k === '04-25' || k === '05-01' || Math.abs(d - p) <= 2 * G; }
  function stato() {
    var cam = f.querySelector('[name=camera]:checked').value, i = ['standard', 'superior', 'appartamento'].indexOf(cam);
    return { cam: cam, i: i, a: arr.value, p: par.value, ad: +$('adulti').value, ba: +$('bambini').value, cane: $('cane').value === '1', letto: $('letto').value === '1' };
  }
  function riepilogo(s, n, tot) { return [T.msg, T.camere[s.i], gg(s.a) + ' > ' + gg(s.p) + ' (' + n + ' ' + (n === 1 ? T.notte : T.notti) + ')', T.adulti + ': ' + s.ad + (s.ba ? ', ' + T.bambini + ': ' + s.ba : ''), s.cane ? T.conCane : '', s.letto ? T.conLetto : '', T.stimaBreve + ': ' + eur(tot)].filter(Boolean); }
  function calcola() {
    var s = stato();
    if (s.a) { par.min = iso(new Date(data(s.a).getTime() + G)); }
    if (!s.a || !s.p) { out.innerHTML = '<p>' + T.scegli + '</p>'; return; }
    if (s.a < o || s.p <= s.a) { out.innerHTML = '<p class="err">' + T.errDate + '</p>'; return; }
    var v = notti(s.a, s.p), tot = 0, gruppi = {}, f1 = false;
    if (v.length > 90) { out.innerHTML = '<p>' + T.lungo + '</p>'; return; }
    v.forEach(function (d) { var p = prezzo(d, s.i); if (festa(d)) f1 = true; tot += p; gruppi[p] = (gruppi[p] || 0) + 1; });
    var n = v.length, righe = Object.keys(gruppi).map(function (p) { return gruppi[p] + ' × ' + eur(+p); });
    var li = ['<li>' + righe.join(', ') + '</li>'];
    if (s.letto) { tot += 15 * n; li.push('<li>' + T.letto + ': ' + eur(15 * n) + '</li>'); }
    if (s.cane) { tot += 5 * n; li.push('<li>' + T.cane + ': ' + eur(5 * n) + '</li>'); }
    var note = ['<p>' + T.tassa.replace('%', D.lang === 'en' ? '€1.50' : '1,50 €') + '</p>'];
    if (f1) note.push('<p>' + T.feste + '</p>');
    var ospiti = s.ad + s.ba;
    if (s.cam !== 'appartamento' && ospiti > 2 && !s.letto) note.push('<p>' + T.troppi + '</p>');
    if (ospiti > 4) note.push('<p>' + T.piu + '</p>');
    var kross = 'https://marconi1935.kross.travel/book/step1?adults=' + s.ad + (s.ba ? '&children=' + s.ba : '') + '&kross_lang=' + D.lang + '&from=' + s.a + '&to=' + s.p;
    var r = riepilogo(s, n, tot);
    out.innerHTML = '<p class="tot">' + eur(tot) + '</p><p>' + T.stima.replace('%n', n + ' ' + (n === 1 ? T.notte : T.notti)).replace('%c', T.camere[s.i]) + '</p><ul>' + li.join('') + '</ul>' + note.join('') +
      '<div class="azioni"><a class="btn btn--primary" href="' + kross + '">' + T.vedi + '</a><a class="btn btn--secondary" href="https://wa.me/393392051015?text=' + encodeURIComponent(r.join('\n')) + '">' + T.wa + '</a><a class="btn btn--secondary" href="mailto:info@marconi1935.it?subject=' + encodeURIComponent(T.ogg + ' ' + s.a) + '&body=' + encodeURIComponent(r.join('\n')) + '">' + T.mail + '</a></div>';
  }
  f.addEventListener('input', calcola); f.addEventListener('change', calcola); f.addEventListener('submit', function (e) { e.preventDefault(); });
  calcola();
})();
