// A TikTok-üzenetek egyszerű játékeseménnyé alakítása.
// A csatlakozó sémaverziónként más mezőneveket használ, ezért mindkét formát elfogadjuk.

export function userOf(d) {
  const u = d.user ?? d.fromUser ?? {};
  const id = String(u.uniqueId || u.displayId || u.userId || u.id || 'ismeretlen');
  return { id, name: String(u.nickname || id).slice(0, 40) };
}

export function createGiftTracker(ttlMs = 10 * 60_000) {
  const streaks = new Map();
  const seen = new Map();

  return function gift(d, now = Date.now()) {
    for (const m of [streaks, seen])
      for (const [k, v] of m) if (now - v.at > ttlMs) m.delete(k);

    const msgId = d.common?.msgId;
    if (msgId && msgId !== '0') {
      if (seen.has(msgId)) return null;
      seen.set(msgId, { at: now });
    }

    const g = d.gift ?? d.giftDetails ?? {};
    const x = d.extendedGiftInfo ?? {};
    const coins = Number(g.diamondCount ?? x.diamond_count ?? x.diamondCount ?? 0) || 1;
    const name = String(g.name ?? g.giftName ?? x.name ?? 'Ajándék');
    const combo = (g.type ?? g.giftType ?? x.type) === 1 || g.combo === true;
    const user = userOf(d);
    const total = Math.max(1, Number(d.repeatCount) || 1);
    let count = total;

    // Sorozatnál a TikTok az összesített darabszámot küldi újra és újra:
    // csak a növekményt adjuk tovább, így azonnal reagál, de semmi sem számít duplán.
    if (combo) {
      const group = d.groupId && String(d.groupId) !== '0' ? String(d.groupId) : '';
      const key = `${user.id}|${d.giftId}|${group}`;
      count = total - (streaks.get(key)?.n ?? 0);
      if (d.repeatEnd && !group) streaks.delete(key);
      else if (count > 0) streaks.set(key, { n: total, at: now });
      if (count <= 0) return null;
    }
    return { type: 'gift', user, gift: name, coins, count };
  };
}

export const chat = d => ({ type: 'chat', user: userOf(d), text: String(d.comment ?? d.content ?? '').slice(0, 100) });
export const like = d => ({ type: 'like', user: userOf(d), count: Math.max(1, Number(d.likeCount ?? d.count) || 1) });
export const follow = d => ({ type: 'follow', user: userOf(d) });
