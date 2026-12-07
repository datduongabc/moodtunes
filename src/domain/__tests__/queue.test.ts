import { nextRepeatMode, shuffleUpNext } from '../queue';

describe('shuffleUpNext', () => {
  it('keeps the current song first and every other song exactly once', () => {
    const queue = ['a', 'b', 'c', 'd', 'e'];
    const out = shuffleUpNext(queue, 2, () => 0.3);
    expect(out.at(0)).toBe('c');
    expect([...out].sort()).toEqual(queue);
  });

  it('returns a copy when the index is outside the queue', () => {
    const queue = ['a', 'b'];
    expect(shuffleUpNext(queue, 5)).toEqual(queue);
  });
});

describe('nextRepeatMode', () => {
  it('cycles off, all, single', () => {
    expect(nextRepeatMode('none')).toBe('all');
    expect(nextRepeatMode('all')).toBe('single');
    expect(nextRepeatMode('single')).toBe('none');
  });
});
