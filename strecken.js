// Detaildaten sind eine optionale Ergänzung des Netzes. Linien erst bei Bedarf entpacken.
class Strecken {
  constructor(text = "", airports = "") {
    this.wege = new Map();
    this.flugorte = new Map();
    for (const zeile of airports.split(/\r?\n/)) {
      if (!zeile || zeile.startsWith("#")) continue;
      const [id, y, x] = zeile.split(" ");
      this.flugorte.set(id, [+y, +x]);
    }
    for (const zeile of text.split(/\r?\n/)) {
      if (!zeile || zeile.startsWith("#")) continue;
      const [typ, a, b, d, linie] = zeile.split(" ");
      if (!(+d > 0) || (!linie && !/^[SsB]$/.test(typ))) continue;      // S/B dürfen ohne Verlauf kommen (strecken-km.txt), er wird nachgeladen
      // "s" = Straße, in einer Richtung berechnet und für beide Richtungen verwendet (halbe Dateigröße).
      const beide = typ === "s", art = beide ? "S" : typ;
      const m = "SBMK".includes(art) ? art : "W";      // M Seeweg, K Seeweg ums Kap, W Fluss
      if (!beide || !this.wege.has(m+a+"-"+b)) this.wege.set(m+a+"-"+b, { typ: art, km: +d, linie });
      if ((m !== "S" || beide) && !(beide && this.wege.has(m+b+"-"+a))) this.wege.set(m+b+"-"+a, { typ: art, km: +d, linie, umgekehrt: true });
    }
  }
  // Verläufe aus der vollen strecken.txt in die schon geladenen Kilometer-Einträge eintragen.
  ergaenze(text) {
    for (const [key, d] of new Strecken(text).wege) {
      const alt = this.wege.get(key);
      if (alt && !alt.linie && alt.km === d.km) { alt.linie = d.linie; if (d.umgekehrt) alt.umgekehrt = true; }
    }
  }
  // Polyline mit 4 Nachkommastellen, vorzeichenbehaftete Differenzen in 5-Bit-Gruppen.
  static punkte(detail) {
    const text = detail.linie, geo = [];
    let i = 0, lat = 0, lon = 0;
    function delta() {
      let v = 0, schritt = 0, c;
      do {
        c = text.charCodeAt(i++) - 63;
        if (!(c >= 0 && c <= 63) || schritt > 25) throw new Error("Ungültige Liniengeometrie");
        v |= (c & 31) << schritt;
        schritt += 5;
      } while (c & 32);
      return v & 1 ? ~(v >> 1) : v >> 1;
    }
    while (i < text.length) {
      lat += delta();
      lon += delta();
      geo.push([lat / 10000, lon / 10000]);
    }
    return detail.umgekehrt ? geo.reverse() : geo;
  }
  finde(a, b, modus, binnen, kap = false) {
    const m = binnen ? "W" : modus === "Straße" ? "S" : modus === "Bahn" ? "B" : modus === "See" ? (kap ? "K" : "M") : null;
    return m ? this.wege.get(m+a+"-"+b) : null;
  }
  flug(von, nach, faktor) {
    const start = this.flugorte.get(von), ziel = this.flugorte.get(nach);
    if (!start || !ziel) return null;
    const direkt = Strecken.luftlinie(start, ziel);
    if (direkt < 1) return null;
    return { typ: "F", km: Math.round(direkt * faktor * 10) / 10, direkt, start, ziel, von, nach };
  }
  static luftlinie(a, b) {
    const r = Math.PI / 180;
    const h = Math.sin((b[0] - a[0]) * r / 2) ** 2 +
      Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
}
if (typeof module !== "undefined") module.exports = Strecken;
