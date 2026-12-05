import { beforeEach, describe, expect, it, vi } from 'vitest';

// A minimal localStorage, installed before the store module is loaded.
const disk = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => disk.get(k) ?? null,
  setItem: (k: string, v: string) => void disk.set(k, v),
  removeItem: (k: string) => void disk.delete(k),
});

const {
  useGame,
  freshSave,
  hasSave,
  canSolve,
  questionsLeft,
  visibleQuestions,
  visibleLocations,
  availableMeetings,
  isNight,
  PHASES,
} = await import('../src/state/store');
const { flushSave, SAVE_KEY } = await import('../src/state/persistence');
const { evidence } = await import('../src/content/evidence');
const { meetingStatus } = await import('../src/state/meeting');

const game = () => useGame.getState();

beforeEach(() => {
  disk.clear();
  useGame.setState({ ...freshSave(), sessionActive: false, restoreFailed: false });
});

describe('starting', () => {
  it('begins on the start screen with nothing to continue', () => {
    expect(game().phase).toBe('start');
    expect(hasSave(game())).toBe(false);
  });

  it('a new game opens the story and can be continued later', () => {
    game().startNewGame('  The Night Owls  ');
    expect(game().teamName).toBe('The Night Owls');
    expect(game().phase).toBe('opening');
    expect(game().sessionActive).toBe(true);
    expect(hasSave(game())).toBe(true);
  });

  it('lists phases in play order', () => {
    expect(PHASES.indexOf('report')).toBeGreaterThan(PHASES.indexOf('investigation'));
    expect(PHASES[PHASES.length - 1]).toBe('reflection');
  });
});

describe('interviews', () => {
  beforeEach(() => {
    game().startNewGame('Team');
    game().finishOpening();
    game().visit('harbor');
  });

  it('a strong question returns the answer and adds evidence to the board', () => {
    const result = game().ask('maria', 'M1');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.newEvidence).toEqual(['HAR-02']);
    expect(game().evidence).toEqual(['HAR-02']);
    expect(game().board.items['HAR-02']).toBeDefined();
  });

  it('a weak question adds no evidence and records its hidden class', () => {
    const result = game().ask('maria', 'M2');
    expect(result.ok && result.newEvidence).toEqual([]);
    expect(game().evidence).toEqual([]);
    expect(game().questionLog[0].class).toBe('vague');
  });

  it('stops at the question limit and refuses repeats', () => {
    expect(game().ask('maria', 'M1').ok).toBe(true);
    expect(game().ask('maria', 'M1')).toEqual({ ok: false, reason: 'alreadyAsked' });
    game().ask('maria', 'M2');
    game().ask('maria', 'M3');
    game().ask('maria', 'M4');
    expect(questionsLeft(game(), 'maria')).toBe(0);
    expect(game().ask('maria', 'M5')).toEqual({ ok: false, reason: 'noQuestionsLeft' });
  });

  it('hides the algae question until the player has read about algae', () => {
    const ids = () => visibleQuestions(game(), 'maria').map((q) => q.id);
    expect(ids()).not.toContain('M6');
    expect(game().ask('maria', 'M6')).toEqual({ ok: false, reason: 'notAvailable' });
    game().collect(['HAR-08']);
    expect(ids()).toContain('M6');
  });

  it('shows the report follow-up only after the wastewater question', () => {
    game().visit('tucano');
    expect(visibleQuestions(game(), 'santos').map((q) => q.id)).not.toContain('T9');
    game().ask('santos', 'T4');
    expect(visibleQuestions(game(), 'santos').map((q) => q.id)).toContain('T9');
    const report = game().ask('santos', 'T9');
    expect(report.ok && report.newEvidence).toEqual(['TUC-02']);
  });

  it('gives one tip per interview and one per weak class', () => {
    const first = game().ask('maria', 'M2'); // vague
    expect(first.ok && first.tip).toBeTruthy();
    const second = game().ask('maria', 'M4'); // opinion, same interview
    expect(second.ok && second.tip).toBeUndefined();
    game().visit('clinic');
    const third = game().ask('ana', 'A3'); // vague again
    expect(third.ok && third.tip).toBeUndefined();
    game().visit('market');
    const fourth = game().ask('carlos', 'C2'); // humorous, with its own text
    expect(fourth.ok && fourth.tip).toBe('Funny question. Not very useful evidence, though.');
  });
});

describe('map and views', () => {
  beforeEach(() => {
    game().startNewGame('Team');
    game().finishOpening();
  });

  it('shows seven places at first; the channel appears once it is discovered', () => {
    const ids = () => visibleLocations(game()).map((l) => l.id);
    expect(ids()).toHaveLength(7);
    expect(ids()).not.toContain('channel');
    game().collect(['HAR-07']);
    expect(ids()).toContain('channel');
  });

  it('the Science Center stays locked until the cat is brought to it', () => {
    game().goTo({ screen: 'location', locationId: 'science' });
    expect(game().view).toEqual({ screen: 'map' });
    game().catchCat();
    game().deliverCat();
    game().goTo({ screen: 'location', locationId: 'science' });
    expect(game().view).toEqual({ screen: 'location', locationId: 'science' });
  });

  it('the timed meeting pauses the investigation clock, and ends when its time runs out', () => {
    game().collect(evidence.slice(0, 5).map((e) => e.id));
    game().startFreeMeeting('meeting1');
    expect(game().view).toEqual({ screen: 'meeting' });
    game().addPlayTime(60_000);
    expect(game().timing.playMs).toBe(0);
    expect(game().freeMeeting?.msLeft).toBe(120_000);
    game().addPlayTime(120_000);
    expect(game().freeMeeting).toBeNull();
    expect(game().meetingOver).toBe(true);
    game().closeMeetingOver();
    game().addPlayTime(1_000);
    expect(game().timing.playMs).toBe(1_000);
    // It is offered only once.
    game().startFreeMeeting('meeting1');
    expect(game().freeMeeting).toBeNull();
  });

  it('leaving the meeting ends its free time, but the Evidence Board is part of it', () => {
    game().collect(evidence.slice(0, 5).map((e) => e.id));
    game().startFreeMeeting('meeting1');
    game().goTo({ screen: 'board' });
    expect(game().freeMeeting).not.toBeNull();
    game().goTo({ screen: 'map' });
    expect(game().freeMeeting).toBeNull();
  });

  it('opening a place records the visit; a hidden place cannot be opened', () => {
    game().goTo({ screen: 'location', locationId: 'harbor' });
    expect(game().view).toEqual({ screen: 'location', locationId: 'harbor' });
    expect(game().visitedLocations).toEqual(['harbor']);
    game().goTo({ screen: 'location', locationId: 'channel' });
    expect(game().view).toEqual({ screen: 'location', locationId: 'harbor' });
    expect(game().visitedLocations).not.toContain('channel');
  });

  it('the first talk opens at five pieces of evidence and the second at ten', () => {
    expect(availableMeetings(game())).toHaveLength(0);
    game().collect(evidence.slice(0, 4).map((e) => e.id));
    expect(availableMeetings(game())).toHaveLength(0);
    game().collect(evidence.slice(4, 5).map((e) => e.id));
    expect(availableMeetings(game()).map((m) => m.id)).toEqual(['meeting1']);
    game().collect(evidence.slice(5, 10).map((e) => e.id));
    expect(availableMeetings(game()).map((m) => m.id)).toEqual(['meeting1', 'meeting2']);
  });

  it('the lab results alone do not jump to the second talk: it needs eight pieces of evidence with them', () => {
    game().collect(['SCI-09']);
    expect(availableMeetings(game())).toHaveLength(0);
    const others = evidence.map((e) => e.id).filter((id) => id !== 'SCI-09');
    game().collect(others.slice(0, 4));
    expect(availableMeetings(game()).map((m) => m.id)).toEqual(['meeting1']);
    game().collect(others.slice(4, 6));
    expect(availableMeetings(game()).map((m) => m.id)).toEqual(['meeting1']);
    game().collect(others.slice(6, 7));
    expect(availableMeetings(game()).map((m) => m.id)).toEqual(['meeting1', 'meeting2']);
  });

  it('views are not available outside the investigation', () => {
    useGame.setState({ phase: 'report', view: { screen: 'map' } });
    game().goTo({ screen: 'board' });
    expect(game().view).toEqual({ screen: 'map' });
  });
});

const RIGHT = ['c', 'd', 'c', 'sick,fewer,more', 'c', 'SCI-09,SCI-10,TUC-03', 'SCI-09:a,SCI-10:a,TUC-03:a', 'c,c,d', 'a,b,c'];
const WRONG = ['a', 'a', 'a', 'more,sick,fewer', 'b', 'CLI-01', 'skip', 'a,a,a', 'd,e,f'];
const answerAll = (answers: string[]) => answers.forEach((a) => game().answerFinal(a));

describe('progress events and the final report', () => {
  beforeEach(() => {
    game().startNewGame('Team');
    game().finishOpening();
  });

  it('brings the tissue analysis with the cat, and the mud and water samples after more investigating', () => {
    // The cat can be brought in straight away: the tissue analysis arrives at once.
    game().deliverCat();
    expect(game().catDelivered).toBe(true);
    expect(game().eventsUnread).toEqual(['labResults']);
    game().deliverCat();
    expect(game().eventsUnread).toEqual(['labResults']);
    game().readEvent('labResults');
    expect(game().evidence).toContain('SCI-09');
    expect(game().evidence).not.toContain('SCI-10');
    expect(game().eventsUnread).toEqual([]);
    // The mud and water samples wait for enough investigating.
    game().collect(evidence.slice(0, 12).map((e) => e.id));
    expect(game().eventsUnread).toEqual([]);
    (['harbor', 'market', 'clinic', 'community', 'square'] as const).forEach((l) => game().visit(l));
    expect(game().eventsUnread).toEqual(['bayResults']);
    game().readEvent('bayResults');
    expect(game().evidence).toContain('SCI-10');
  });

  it('the player may begin the report at any moment of the investigation, and it never leads back', () => {
    // Straight after the opening, with no evidence at all: the decision is the player's.
    expect(game().evidence).toEqual([]);
    expect(canSolve(game())).toBe(true);
    expect(game().beginReport()).toBe(true);
    expect(game().phase).toBe('report');
    game().finishOpening();
    game().goTo({ screen: 'map' });
    expect(game().phase).toBe('report');
    expect(game().beginReport()).toBe(false);
  });

  it('the report cannot be begun before the investigation starts', () => {
    useGame.setState({ phase: 'opening' });
    expect(canSolve(game())).toBe(false);
    expect(game().beginReport()).toBe(false);
    expect(game().phase).toBe('opening');
  });

  it('locks each answer and moves to the profile after the last one', () => {
    useGame.setState({ phase: 'report' });
    game().answerFinal('c');
    expect(game().final).toMatchObject({ index: 1, answers: { R1: 'c' } });
    game().answerFinal('not-an-option');
    expect(game().final.index).toBe(1);
    // An answer that does not fit the step (a pick where an order is needed) is ignored too.
    for (const answer of ['d', 'c', 'sick,fewer,more', 'c']) game().answerFinal(answer);
    expect(game().final.index).toBe(5);
    game().answerFinal('not-a-clue');
    expect(game().final.index).toBe(5);
    game().answerFinal('SCI-09,SCI-10,TUC-03');
    expect(game().final.index).toBe(6);
    game().answerFinal('SCI-09:z');
    expect(game().final.index).toBe(6);
    game().answerFinal('SCI-09:a,SCI-10:b,TUC-03:c');
    expect(game().final.index).toBe(7);
    game().answerFinal('c,a');
    expect(game().final.index).toBe(7);
    game().answerFinal('c,c,d');
    expect(game().final.index).toBe(8);
    game().answerFinal('a,b');
    expect(game().final.index).toBe(8);
    game().answerFinal('a,b,c');
    expect(game().final.index).toBe(9);
    expect(game().final.answers.R1).toBe('c');
    // The last answer stops the clock but the meeting stays open for its ending.
    expect(game().phase).toBe('report');
    game().finishMeeting();
    expect(game().phase).toBe('profile');
  });
});

describe('evidence board', () => {
  beforeEach(() => {
    game().startNewGame('Team');
    game().collect(['HAR-01', 'HAR-06']);
  });

  it('moves, tags and untags evidence', () => {
    game().moveItem('HAR-01', 500, 400);
    game().setTag('HAR-01', 'important');
    expect(game().board.items['HAR-01']).toMatchObject({ x: 500, y: 400, tag: 'important' });
    game().setTag('HAR-01', undefined);
    expect(game().board.items['HAR-01'].tag).toBeUndefined();
  });

  it('keeps items inside the board', () => {
    game().moveItem('HAR-01', -50, 99999);
    expect(game().board.items['HAR-01']).toMatchObject({ x: 0, y: 1430 });
  });

  it('adds notes and strings; deleting a note removes its strings', () => {
    const note = game().addNote(100, 100);
    game().updateNote(note, 'Why is João healthy?');
    game().addLink(note, 'HAR-01');
    game().addLink('HAR-01', note); // same pair, ignored
    game().addLink('HAR-01', 'HAR-06');
    expect(game().board.links).toHaveLength(2);
    game().deleteNote(note);
    expect(game().board.notes).toHaveLength(0);
    expect(game().board.links).toHaveLength(1);
  });
});

describe('saving and restoring', () => {
  it('restores the exact state after a refresh', async () => {
    game().startNewGame('Team');
    game().finishOpening();
    game().visit('harbor');
    game().ask('maria', 'M1');
    game().moveItem('HAR-02', 640, 320);
    const note = game().addNote(200, 200);
    game().updateNote(note, 'Check the rats.');
    flushSave();
    expect(disk.has(SAVE_KEY)).toBe(true);

    // Simulate a fresh page load.
    useGame.setState({ ...freshSave(), sessionActive: false });
    await useGame.persist.rehydrate();

    expect(game().teamName).toBe('Team');
    expect(game().phase).toBe('investigation');
    expect(game().asked.maria).toEqual(['M1']);
    expect(game().evidence).toEqual(['HAR-02']);
    expect(game().board.items['HAR-02']).toMatchObject({ x: 640, y: 320 });
    expect(game().board.notes[0].text).toBe('Check the rats.');
    expect(game().sessionActive).toBe(false); // back on the start screen, ready to continue
    expect(hasSave(game())).toBe(true);
  });

  it('does not save the session flags', () => {
    game().startNewGame('Team');
    flushSave();
    const saved = JSON.parse(disk.get(SAVE_KEY)!);
    expect(saved.state.sessionActive).toBeUndefined();
    expect(saved.state.storageOk).toBeUndefined();
    expect(saved.version).toBe(1);
  });

  it('survives a corrupt save', async () => {
    disk.set(SAVE_KEY, '{ this is not json');
    await useGame.persist.rehydrate();
    await Promise.resolve();
    expect(game().phase).toBe('start');
    expect(game().restoreFailed).toBe(true);
  });

  it('discards a save from another version', async () => {
    disk.set(SAVE_KEY, JSON.stringify({ state: { phase: 'report', teamName: 'Old' }, version: 99 }));
    await useGame.persist.rehydrate();
    expect(game().phase).toBe('start');
    expect(game().teamName).toBe('');
  });

  it('fills in fields missing from a damaged save', async () => {
    disk.set(
      SAVE_KEY,
      JSON.stringify({ state: { phase: 'investigation', teamName: 'Half', timing: { startedAt: 5 } }, version: 1 }),
    );
    await useGame.persist.rehydrate();
    expect(game().teamName).toBe('Half');
    expect(game().evidence).toEqual([]);
    expect(game().board.notes).toEqual([]);
    expect(game().final).toEqual({ index: 0, answers: {} });
  });
});

describe('play clock', () => {
  it('counts from entering Vila do Sol until the last report answer', () => {
    game().startNewGame('Team');
    game().addPlayTime(5000); // still reading the opening story
    expect(game().timing.playMs).toBe(0);

    game().finishOpening();
    game().addPlayTime(60_000);
    expect(game().timing.playMs).toBe(60_000);

    useGame.setState({ phase: 'report' });
    game().addPlayTime(30_000);
    expect(game().timing.playMs).toBe(90_000);

    answerAll(WRONG);
    game().addPlayTime(5_000); // the ending is on screen: the clock stopped at the last answer
    expect(game().timing.playMs).toBe(90_000);
    game().finishMeeting();
    expect(game().phase).toBe('profile');
    game().addPlayTime(10_000);
    expect(game().timing.playMs).toBe(90_000);
  });

  it('does not count while the game sits on the start screen', () => {
    game().startNewGame('Team');
    game().finishOpening();
    useGame.setState({ sessionActive: false });
    game().addPlayTime(10_000);
    expect(game().timing.playMs).toBe(0);
  });

  it('is kept across a refresh', async () => {
    game().startNewGame('Team');
    game().finishOpening();
    game().addPlayTime(125_000);
    flushSave();
    useGame.setState({ ...freshSave(), sessionActive: false });
    await useGame.persist.rehydrate();
    expect(game().timing.playMs).toBe(125_000);
  });
});

describe('teacher tools', () => {
  it('times every phase but keeps the player clock to investigation and report', () => {
    game().startNewGame('Team');
    game().addPlayTime(40_000); // opening story
    game().finishOpening();
    game().addPlayTime(600_000);
    expect(game().timing.phaseMs).toEqual({ opening: 40_000, investigation: 600_000 });
    expect(game().timing.playMs).toBe(600_000);
  });

  it('erases the saved game and returns to the start screen', async () => {
    game().startNewGame('Team');
    game().finishOpening();
    game().collect(['HAR-01']);
    game().resetDevice();
    expect(hasSave(game())).toBe(false);
    expect(game().sessionActive).toBe(false);
    flushSave();
    await useGame.persist.rehydrate();
    expect(game().evidence).toEqual([]);
    expect(game().teamName).toBe('');
  });

  it('exports a summary without the team name or anything the students typed', async () => {
    const { buildSessionSummary } = await import('../src/state/summary');
    game().startNewGame('Secret Team Name');
    game().finishOpening();
    game().visit('harbor');
    game().ask('maria', 'M1');
    game().ask('maria', 'M2');
    const note = game().addNote(10, 10);
    game().updateNote(note, 'private note text');
    game().saveMeetingAnswer('meeting1', 'm1-pattern', 'private meeting text');
    game().setTag('HAR-02', 'important');
    game().addPlayTime(120_000);

    const summary = buildSessionSummary(game());
    const text = JSON.stringify(summary);
    expect(text).not.toContain('Secret Team Name');
    expect(text).not.toContain('private note text');
    expect(text).not.toContain('private meeting text');
    expect(summary.finished).toBe(false);
    expect(summary.report).toBeNull();
    expect(summary.questions.byClass).toEqual({ strong: 1, vague: 1 });
    expect(summary.board).toEqual({ tagged: { important: 1 }, notes: 1, conclusions: 0, conclusionsWithEvidence: 0, strings: 0 });
    expect(summary.meetings.meeting1.promptsAnswered).toBe(1);
    expect(summary.minutes.investigationAndReport).toBe(2);

    useGame.setState({ phase: 'report' });
    answerAll(RIGHT);
    const done = buildSessionSummary(game());
    expect(done.finished).toBe(true);
    expect(done.report?.outOf).toBe(9);
    expect(done.report?.solved).toBe(true);
    expect(Object.keys(done.report!.levels)).toHaveLength(5);
  });
});

describe('after the report', () => {
  it('lets the closing screens be visited in any order, and nothing else', () => {
    game().startNewGame('Team');
    game().finishOpening();

    // Not during the investigation: there is no shortcut to the report or beyond.
    game().visitAfterGame('profile');
    expect(game().phase).toBe('investigation');

    useGame.setState({ phase: 'report' });
    game().visitAfterGame('reveal');
    expect(game().phase).toBe('report');

    answerAll(WRONG);
    game().finishMeeting();
    expect(game().phase).toBe('profile');
    game().visitAfterGame('reflection');
    expect(game().phase).toBe('reflection');
    game().visitAfterGame('profile');
    expect(game().phase).toBe('profile');

    // Still no way back into the investigation or the report.
    game().finishOpening();
    game().goTo({ screen: 'map' });
    expect(game().beginReport()).toBe(false);
    expect(game().phase).toBe('profile');
  });
});

describe('town meeting answers', () => {
  beforeEach(() => {
    game().startNewGame('Team');
    game().finishOpening();
    game().beginReport();
  });

  it('can be answered straight away, with no written explanation first', () => {
    game().answerFinal('c');
    expect(game().final.index).toBe(1);
  });

  it('solves the case with the first round, the map and 70% right; trust rises and falls with each answer', () => {
    answerAll(RIGHT);
    expect(meetingStatus(game().final.answers)).toMatchObject({ solved: true, right: 9, bestStreak: 9, trust: 100 });
  });

  it('does not solve the case when the map is wrong, however many others are right', () => {
    answerAll(['c', 'd', 'a', 'sick,fewer,more', 'c', 'SCI-09,SCI-10,TUC-03', 'SCI-09:a,SCI-10:a,TUC-03:a', 'c,c,d', 'a,b,c']);
    const status = meetingStatus(game().final.answers);
    expect(status.right).toBe(8);
    expect(status.solved).toBe(false);
  });

  it('an unfinished save from before the meeting starts it over', async () => {
    disk.set(
      SAVE_KEY,
      JSON.stringify({
        state: { phase: 'report', teamName: 'Old', timing: { startedAt: 5 }, final: { index: 3, answers: { R1: 'c' }, explanation: 'x', explanationDone: true } },
        version: 1,
      }),
    );
    await useGame.persist.rehydrate();
    expect(game().final).toEqual({ index: 0, answers: {} });
  });
});

describe('conclusions on the board', () => {
  it('are notes of their own kind, with room for a longer text', () => {
    game().startNewGame('Team');
    const note = game().addNote(10, 10);
    const conclusion = game().addNote(10, 10, 'conclusion');
    const long = 'x'.repeat(300);
    game().updateNote(note, long);
    game().updateNote(conclusion, long);
    const byId = Object.fromEntries(game().board.notes.map((n) => [n.id, n]));
    expect(byId[note].kind).toBe('note');
    expect(byId[note].text).toHaveLength(140);
    expect(byId[conclusion].kind).toBe('conclusion');
    expect(byId[conclusion].text).toHaveLength(240);
  });
});

describe('the Evidence Board asks for attention', () => {
  it('counts new evidence as unseen until the player looks at the board', () => {
    game().startNewGame('Team');
    game().finishOpening();
    expect(game().boardSeen).toBe(0);
    game().collect(['HAR-01', 'HAR-02']);
    expect(game().evidence.length).toBeGreaterThan(game().boardSeen);
    game().markBoardSeen();
    expect(game().boardSeen).toBe(2);
    game().collect(['HAR-03']);
    expect(game().evidence.length).toBeGreaterThan(game().boardSeen);
  });

  it('is remembered across a refresh, and older saves start at zero', async () => {
    game().startNewGame('Team');
    game().collect(['HAR-01']);
    game().markBoardSeen();
    flushSave();
    useGame.setState({ ...freshSave(), sessionActive: false });
    await useGame.persist.rehydrate();
    expect(game().boardSeen).toBe(1);

    disk.set(SAVE_KEY, JSON.stringify({ state: { phase: 'investigation', teamName: 'Old', timing: { startedAt: 5 } }, version: 1 }));
    await useGame.persist.rehydrate();
    expect(game().boardSeen).toBe(0);
  });
});

describe('cat chase milestones', () => {
  it('marks the cat as caught, then delivered; delivering also counts as caught', () => {
    game().startNewGame('Team');
    game().finishOpening();
    expect(game().catCaught).toBe(false);
    game().catchCat();
    expect(game().catCaught).toBe(true);
    expect(game().catDelivered).toBe(false);
    game().deliverCat();
    expect(game().catDelivered).toBe(true);
  });
});

describe('show your proof', () => {
  it('is right when most of the clues shown really support the conclusion', async () => {
    const { isRight } = await import('../src/state/meeting');
    const { stepById } = await import('../src/content/townMeeting');
    const proof = stepById.P1;
    expect(isRight(proof, 'SCI-09,SCI-10,TUC-03')).toBe(true);
    expect(isRight(proof, 'SCI-09,SCI-10,CLI-01')).toBe(true); // two of three
    expect(isRight(proof, 'SCI-09,CLI-01,MKT-02')).toBe(false); // only one of three
    expect(isRight(proof, 'SCI-09')).toBe(true); // a single clue, and it is a key one
    expect(isRight(proof, 'RES-01,RES-02,SQ-06')).toBe(true); // what the sick and the healthy families eat
    expect(isRight(proof, 'CLI-01')).toBe(false);
    expect(isRight(proof, 'none')).toBe(false);
  });
});

describe('what do the clues tell you', () => {
  it('is right when at least half of the thoughts are the supported ones, and a skipped step is neutral', async () => {
    const { isRight, cluesNeedingThoughts, meetingStatus: status } = await import('../src/state/meeting');
    const { stepById } = await import('../src/content/townMeeting');
    const step = stepById.P2;
    expect(isRight(step, 'SCI-09:a,SCI-10:a,TUC-03:a')).toBe(true);
    expect(isRight(step, 'SCI-09:a,SCI-10:b,TUC-03:a')).toBe(true); // two of three
    expect(isRight(step, 'SCI-09:a,SCI-10:b,TUC-03:c')).toBe(false); // one of three
    expect(isRight(step, 'SCI-09:a,SCI-10:b')).toBe(true); // one of two
    expect(isRight(step, 'SCI-09:b')).toBe(false);
    expect(isRight(step, 'skip')).toBe(false);
    // Only clues with thoughts to choose from need them; others are skipped.
    expect(cluesNeedingThoughts('SCI-09,CLI-01,TUC-03')).toEqual(['SCI-09', 'TUC-03']);
    expect(cluesNeedingThoughts('CLI-01')).toEqual([]);
    expect(cluesNeedingThoughts('none')).toEqual([]);
    // Skipped: no trust change, not counted as right or wrong, and the case can still be solved.
    const all = { R1: 'c', R2: 'd', R3: 'c', R4: 'sick,fewer,more', R6: 'c', P1: 'SCI-09,SCI-10,TUC-03', P2: 'skip', R7: 'c,c,d', M1: 'a,b,c' };
    expect(status(all)).toMatchObject({ solved: true, right: 8, counted: 8, answered: 9 });
  });
});

describe('what should happen to Tucano', () => {
  it('is right only with exactly the three measures, in any order', async () => {
    const { isRight, isValidAnswer } = await import('../src/state/meeting');
    const { stepById } = await import('../src/content/townMeeting');
    const step = stepById.M1;
    expect(isRight(step, 'c,a,b')).toBe(true);
    expect(isRight(step, 'a,b,d')).toBe(false); // closing the factory is not one of the measures
    expect(isRight(step, 'd,e,f')).toBe(false);
    expect(isValidAnswer(step, 'a,b')).toBe(false); // three are needed
    expect(isValidAnswer(step, 'a,a,b')).toBe(false);
    expect(isValidAnswer(step, 'a,b,z')).toBe(false);
    expect(isValidAnswer(step, 'a,b,g')).toBe(true);
  });
});

describe('night on the map', () => {
  it('starts as day and turns to night with the second timed meeting', () => {
    useGame.setState({ ...freshSave(), phase: 'investigation', evidence: ['HAR-01', 'HAR-02', 'HAR-03', 'HAR-04', 'HAR-07', 'HAR-08', 'HAR-09', 'MKT-01', 'MKT-06', 'CLI-04'] });
    useGame.getState().startFreeMeeting('meeting1');
    expect(isNight(useGame.getState())).toBe(false);
    useGame.getState().startFreeMeeting('meeting2');
    expect(isNight(useGame.getState())).toBe(true);
  });

  it('also turns to night when something is written in the second talk, but not when it is only skipped', () => {
    useGame.setState({ ...freshSave(), phase: 'investigation' });
    useGame.getState().skipFreeMeeting('meeting2');
    expect(isNight(useGame.getState())).toBe(false);
    useGame.getState().saveMeetingAnswer('meeting2', 'm2-common', 'They all eat the fish.');
    expect(isNight(useGame.getState())).toBe(true);
  });
});

describe('opening the second talk without the timed meeting', () => {
  it('turns to night even if nothing is written, but only once the talk is available', () => {
    useGame.setState({ ...freshSave(), phase: 'investigation' });
    useGame.getState().openTalk('meeting2');
    expect(isNight(useGame.getState())).toBe(false);
    useGame.setState({
      evidence: ['SCI-09', 'HAR-01', 'HAR-02', 'HAR-03', 'HAR-04', 'HAR-07', 'HAR-08', 'MKT-01'],
    });
    useGame.getState().openTalk('meeting1');
    expect(isNight(useGame.getState())).toBe(false);
    useGame.getState().openTalk('meeting2');
    expect(isNight(useGame.getState())).toBe(true);
  });
});

describe('sending an answer to Whatson', () => {
  it('marks it once, and only when something was written', () => {
    useGame.setState({ ...freshSave(), phase: 'investigation' });
    useGame.getState().sendMeetingAnswer('meeting1', 'm1-pattern');
    expect(useGame.getState().sentAnswers).toEqual([]);
    useGame.getState().saveMeetingAnswer('meeting1', 'm1-pattern', 'ok');
    useGame.getState().sendMeetingAnswer('meeting1', 'm1-pattern');
    useGame.getState().sendMeetingAnswer('meeting1', 'm1-pattern');
    expect(useGame.getState().sentAnswers).toEqual(['meeting1:m1-pattern']);
  });
});
