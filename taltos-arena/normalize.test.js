import test from 'node:test';
import assert from 'node:assert/strict';
import { createGiftTracker, chat, like } from './normalize.js';

const user = { uniqueId: 'anna', nickname: 'Anna' };
const rose = (repeatCount, repeatEnd = 0, groupId = 'g1') =>
  ({ user, giftId: 5655, groupId, repeatCount, repeatEnd, gift: { name: 'Rose', type: 1, diamondCount: 1 } });

test('sorozatból minden rózsa pontosan egyszer számít', () => {
  const g = createGiftTracker();
  const all = [rose(1), rose(3), rose(3), rose(7), rose(7, 1)].map(d => g(d)?.count ?? 0);
  assert.deepEqual(all, [1, 2, 0, 4, 0]);
  assert.equal(g(rose(2, 0, 'g2')).count, 2);
});
test('csoportazonosító nélkül az új sorozat elölről indul', () => {
  const g = createGiftTracker();
  assert.equal(g(rose(2, 0, '')).count, 2);
  assert.equal(g(rose(2, 1, '')), null);
  assert.equal(g(rose(1, 0, '')).count, 1);
});
test('ismételt üzenet nem számít duplán', () => {
  const g = createGiftTracker();
  const d = { user, common: { msgId: '9' }, giftId: 1, gift: { name: 'Galaxy', type: 2, diamondCount: 1000 } };
  assert.equal(g(d).coins, 1000);
  assert.equal(g(d), null);
});
test('mindkét mezőséma működik', () => {
  const g = createGiftTracker();
  const e = g({ user: { id: '1', displayId: 'b', nickname: 'Béla' }, giftId: 2, repeatCount: 1, giftDetails: { giftName: 'Cap', giftType: 2, diamondCount: 99 } });
  assert.deepEqual([e.user.id, e.user.name, e.gift, e.coins], ['b', 'Béla', 'Cap', 99]);
  assert.equal(chat({ user, content: 'tűz' }).text, 'tűz');
  assert.equal(like({ user, count: 12 }).count, 12);
});
