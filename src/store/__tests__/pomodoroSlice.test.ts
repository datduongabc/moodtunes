import { pomodoroActions as a, pomodoroSlice } from '../pomodoroSlice';

const reduce = (actions: Parameters<typeof pomodoroSlice.reducer>[1][]) =>
  actions.reduce(pomodoroSlice.reducer, pomodoroSlice.reducer(undefined, { type: 'init' }));

describe('pomodoro run (Session complete summary)', () => {
  it('counts completed rounds and their minutes, and ends with the summary', () => {
    const s = reduce([
      a.runStarted(1000),
      a.started({ phase: 'focus', endsAtMs: 2000 }),
      a.roundCompleted(25),
      a.started({ phase: 'break', endsAtMs: 3000 }),
      a.breakCompleted(5),
      a.reset(),
    ]);
    expect(s.phase).toBe('idle');
    expect(s.run).toEqual({ startedAt: 1000, rounds: 1, focusMin: 25, breakMin: 5, ended: true });
  });

  it('drops a run that was ended before any round completed', () => {
    const s = reduce([a.runStarted(1000), a.started({ phase: 'focus', endsAtMs: 2000 }), a.reset()]);
    expect(s.run).toBeNull();
  });

  it('starts a new run after an ended one and clears it on Done', () => {
    const ended = reduce([a.runStarted(1000), a.roundCompleted(25), a.reset()]);
    const next = pomodoroSlice.reducer(ended, a.runStarted(5000));
    expect(next.run).toEqual({ startedAt: 5000, rounds: 0, focusMin: 0, breakMin: 0, ended: false });
    expect(pomodoroSlice.reducer(next, a.runCleared()).run).toBeNull();
  });
});
