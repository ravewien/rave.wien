// Event-Seiten (/e/…) und Übersicht (/events/): geteilte Links (?s, ?ref=…) öffnen direkt die Karte in der App, sonst bleibt die Seite stehen.
// Gezählt wird nur allgemein („Event-Seite“), nicht welches Event.
(function () {
  var h = document.documentElement, id = h.getAttribute("data-ev"), p = new URLSearchParams(location.search);
  var ref = p.has("ref") || p.has("utm_source") || p.has("q");
  if (id && (p.has("s") || ref)) { location.replace("/" + (ref ? location.search : "?ref=geteilt") + "#" + id); return; }
  if (!/(^|\.)rave\.wien$/.test(location.hostname)) return;
  window.goatcounter = { path: id ? "/e" : "/events/", title: id ? "Event-Seite" : "Alle Events (Übersicht)" };
  var s = document.createElement("script"); s.async = true; s.src = "/vendor/count.js"; s.setAttribute("data-goatcounter", "https://ravedotwien.goatcounter.com/count"); document.head.appendChild(s);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-z]"); if (!a) return;
    try { window.goatcounter.count({ path: "eventseite/" + a.getAttribute("data-z"), title: "Event-Seite: " + a.getAttribute("data-z"), event: true }); } catch (_) {}
  });
})();
