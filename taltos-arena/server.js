// Helyi híd: TikTok LIVE -> böngésző (Server-Sent Events). Csak ezen a gépen érhető el.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';
import { createGiftTracker, chat, like, follow } from './normalize.js';

const username = (process.argv[2] || process.env.TIKTOK_USER || '').replace(/^@/, '');
const port = Number(process.env.PORT) || 8787;
const clients = new Set();
let status = { type: 'status', state: username ? 'connecting' : 'offline', user: username };

const write = (res, e) => res.write(`data: ${JSON.stringify(e)}\n\n`);
const send = e => { for (const res of clients) write(res, e); };
const setStatus = (state, detail = '') => {
  status = { type: 'status', state, user: username, detail };
  console.log(`[TikTok] ${state}${detail ? ' - ' + detail : ''}`);
  send(status);
};

http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    clients.add(res);
    write(res, status);
    res.on('close', () => clients.delete(res));
  } else if (path === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(await readFile(new URL('./index.html', import.meta.url)));
  } else {
    res.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Próba:  http://localhost:${port}/`);
  console.log(`Adás:   http://localhost:${port}/?live`);
  if (!username) console.log('Nincs megadva TikTok-név, csak próbamód. Élőhöz: npm start -- felhasznalonev');
});
setInterval(() => { for (const res of clients) res.write(': ping\n\n'); }, 15_000).unref();

if (username) {
  const live = new TikTokLiveConnection(username, {
    processInitialData: false, // újracsatlakozáskor ne játssza le a régi ajándékokat
    enableExtendedGiftInfo: true,
    ...(process.env.EULER_API_KEY ? { apiKey: process.env.EULER_API_KEY } : {}),
  });
  const gift = createGiftTracker();
  const on = (name, fn) => live.on(name, d => {
    try { const e = fn(d); if (e) send(e); } catch (err) { console.error(`[${name}]`, err.message); }
  });
  on(WebcastEvent.GIFT, d => {
    const e = gift(d);
    if (e) console.log(`${e.user.name}: ${e.gift} x${e.count} (${e.coins} érme)`);
    return e;
  });
  on(WebcastEvent.CHAT, chat);
  on(WebcastEvent.LIKE, like);
  on(WebcastEvent.FOLLOW, follow);

  let timer, wait = 15;
  const retry = why => {
    setStatus('waiting', `${why} Újra ${wait} mp múlva.`);
    clearTimeout(timer);
    timer = setTimeout(connect, wait * 1000);
    wait = Math.min(wait * 2, 120);
  };
  const connect = async () => {
    setStatus('connecting');
    try { await live.connect(); wait = 15; setStatus('live'); }
    catch (err) { retry(String(err?.message || err).slice(0, 160)); }
  };
  live.on(ControlEvent.DISCONNECTED, () => { if (status.state === 'live') retry('Megszakadt a kapcsolat.'); });
  live.on(ControlEvent.ERROR, err => console.error('[TikTok hiba]', err?.info || err?.message || err));
  connect();
}
