// Winziger MQTT-3.1.1-Client über WebSocket, für Browser und Node. Nur was der Chat braucht: abonnieren, senden (QoS 1, gespeichert), löschen.
const enc = new TextEncoder(), dec = new TextDecoder();
const str = (s) => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function paket(kopf, teil) { const l = []; let n = teil.length; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; l.push(b); } while (n); return Uint8Array.from([kopf, ...l, ...teil]); }
export function verbinde({ url = 'wss://broker.hivemq.com:8884/mqtt', themen, beiNachricht, beiStatus = () => {} }) {
  let ws, puffer = new Uint8Array(0), offen = false, ende = false, pid = 1, puls, pause = 1000; const warten = new Map();
  const id = 'tt' + Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
  function los() {
    if (ende) return; ws = new WebSocket(url, 'mqtt'); ws.binaryType = 'arraybuffer'; puffer = new Uint8Array(0);
    ws.onopen = () => ws.send(paket(0x10, [...str('MQTT'), 4, 2, 0, 60, ...str(id)]));
    ws.onmessage = (e) => { const n = new Uint8Array(e.data), p = new Uint8Array(puffer.length + n.length); p.set(puffer); p.set(n, puffer.length); puffer = p; lies(); };
    ws.onclose = () => { clearInterval(puls); offen = false; beiStatus(false); for (const w of warten.values()) w.nein(new Error('getrennt')); warten.clear(); if (!ende) { setTimeout(los, pause); pause = Math.min(pause * 2, 30000); } };
    ws.onerror = () => {};
  }
  function lies() {
    for (;;) {
      let i = 1, l = 0, m = 1, b; if (puffer.length < 2) return;
      do { if (i >= puffer.length) return; b = puffer[i++]; l += (b & 127) * m; m *= 128; } while (b & 128);
      if (puffer.length < i + l) return; const art = puffer[0], t = puffer.slice(i, i + l); puffer = puffer.slice(i + l);
      if (art >> 4 === 2) { if (t[1] !== 0) { ws.close(); return; } offen = true; pause = 1000; ws.send(paket(0x82, [0, 1, ...themen.flatMap((x) => [...str(x), 0])])); puls = setInterval(() => ws.send(Uint8Array.from([0xc0, 0])), 30000); beiStatus(true); }
      else if (art >> 4 === 3) { const n = (t[0] << 8) | t[1], q = (art >> 1) & 3; beiNachricht(dec.decode(t.slice(2, 2 + n)), dec.decode(t.slice(2 + n + (q ? 2 : 0)))); }
      else if (art >> 4 === 4) { const n = (t[0] << 8) | t[1]; warten.get(n)?.ja(); warten.delete(n); }
    }
  }
  los();
  return {
    // Löst erst auf, wenn der Server den Empfang bestätigt hat. Leerer Text löscht eine gespeicherte Nachricht.
    sende: (thema, text) => new Promise((ja, nein) => { if (!offen) { nein(new Error('nicht verbunden')); return; } pid = pid % 65000 + 1; const n = pid; warten.set(n, { ja, nein }); ws.send(paket(0x33, [...str(thema), n >> 8, n & 255, ...enc.encode(text)])); setTimeout(() => { if (warten.delete(n)) nein(new Error('keine Bestätigung')); }, 10000); }),
    schliesse() { ende = true; ws.close(); },
  };
}
