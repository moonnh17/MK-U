import { clampVolume } from '../systems/music';
/**
 * 영구 저장 (localStorage). 런 사이에 남는 것만: 마기력 결정, 직업별 강화, 처음 본 컷씬·제미니 대사, 과거의 기억 조각, 첫 실행 여부.
 * 읽다가 실패하거나 내용이 깨져 있으면 기본값으로 시작한다(게임은 저장 없이도 돌아간다).
 */
import type { CutIn, CutPage } from '../ui/cutscenePages';

export const SAVE_KEY = 'mku.save';
export const SAVE_VERSION = 1;

/** 다시보기용으로 저장한 컷씬 (컷인 + 설명창 그대로) */
export interface SavedCutscene {
  cut: CutIn;
  pages: CutPage[];
  /** 처음 본 순서 */
  order: number;
}

/** 진행 중인 런: 이번 스테이지를 시작할 때의 시드 + 씬 시작 데이터(RunSceneData를 JSON으로) */
export interface RunSave {
  seed: number;
  /** 이어할 스테이지 (시작창 표시용, 새 런이면 1-1) */
  chapter: number;
  stage: number;
  data: Record<string, unknown>;
}

/** 끝난 런 한 판의 기록 (실험장 관측창에서 본다) */
export interface RunHistoryEntry {
  job: string;
  advancement: string | null;
  overflow: boolean;
  /** 마지막 챕터까지 클리어 */
  cleared: boolean;
  /** 끝난 스테이지 */
  chapter: number;
  stage: number;
  playSec: number;
  kills: number;
  bossKills: number;
  crystals: number;
  /** 끝난 시각 (ms) */
  at: number;
}

/** 새 기록을 맨 앞에, max개까지만 */
export function pushHistory(list: RunHistoryEntry[], entry: RunHistoryEntry, max: number): RunHistoryEntry[] {
  return [entry, ...list].slice(0, max);
}

export interface SaveData {
  version: number;
  crystals: number;
  /** 직업 id → 강화 항목 id → 레벨 (M5-D) */
  upgrades: Record<string, Record<string, number>>;
  cutscenes: Record<string, SavedCutscene>;
  /** 얻은 과거의 기억 조각 수 (칸이 순서대로 열린다) */
  pastShards: number;
  /** 캡슐에서 깨어나는 첫 실행 연출을 봤는지 (M5-C) */
  firstRunDone: boolean;
  /** 현재의 기억에 남은 미모사 제미니 대사: 칸 id → 본 문장(텍스트 키)·처음 본 순서 */
  gemini: Record<string, { lines: string[]; order: number }>;
  /** 도감: 처음 만난 적·얻은 아이템·주운 무기 id */
  codex: { enemies: string[]; items: string[]; weapons: string[] };
  /** 소리 꺼 둠 */
  muted: boolean;
  /** 음악·효과음 음량 0~1 */
  musicVolume: number;
  sfxVolume: number;
  /** 첫 방 조작 안내를 봤는지 */
  tutorialDone: boolean;
  /** 화면 효과 약하게 (점멸·글리치 강도·빈도를 줄인다) */
  reduceFx: boolean;
  /** 본편(3-5)을 한 번이라도 클리어했다: 실험장 오버플로우 포털이 열린다 */
  storyCleared: boolean;
  /** 오버플로우 7-5 아크로 미모사를 한 번이라도 처치했다: 시작창 로고가 아크로판으로 */
  acroCleared: boolean;
  /** 오버플로우 최고 도달 스테이지 (본편 기록과 따로) */
  overflowBest: { chapter: number; stage: number } | null;
  /** 첫 판 안내(1-1 연습 더미·제미니 안내·완화)를 마쳤는지: 1-1을 넘기거나 런이 끝나면 */
  guideDone: boolean;
  /** 진행 중인 런 (없으면 null). 사망·클리어 결산에서 지운다 */
  run: RunSave | null;
  /** 끝난 런 기록, 최근 것이 앞 */
  history: RunHistoryEntry[];
}

export function defaultSave(): SaveData {
  return { version: SAVE_VERSION, crystals: 0, upgrades: {}, cutscenes: {}, pastShards: 0, firstRunDone: false, gemini: {}, codex: { enemies: [], items: [], weapons: [] }, muted: false, musicVolume: 1, sfxVolume: 1, tutorialDone: false, reduceFx: false, storyCleared: false, acroCleared: false, overflowBest: null, guideDone: false, run: null, history: [] };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const nonNeg = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : fallback);

/** 저장 문자열 → 데이터. 모르는 값은 버리고 빠진 값은 기본값 */
export function parseSave(raw: string | null): SaveData {
  const d = defaultSave();
  if (!raw) return d;
  let o: unknown;
  try {
    o = JSON.parse(raw);
  } catch {
    return d;
  }
  if (!isObj(o) || o.version !== SAVE_VERSION) return d;
  const upgrades: SaveData['upgrades'] = {};
  if (isObj(o.upgrades)) {
    for (const [job, levels] of Object.entries(o.upgrades)) {
      if (!isObj(levels)) continue;
      upgrades[job] = {};
      for (const [k, v] of Object.entries(levels)) upgrades[job]![k] = nonNeg(v, 0);
    }
  }
  const cutscenes: SaveData['cutscenes'] = {};
  if (isObj(o.cutscenes)) {
    for (const [id, c] of Object.entries(o.cutscenes)) {
      if (isObj(c) && isObj(c.cut) && Array.isArray(c.pages)) cutscenes[id] = { cut: c.cut as unknown as CutIn, pages: c.pages as CutPage[], order: nonNeg(c.order, 0) };
    }
  }
  const gemini: SaveData['gemini'] = {};
  if (isObj(o.gemini)) {
    for (const [id, g] of Object.entries(o.gemini)) {
      if (isObj(g) && Array.isArray(g.lines) && g.lines.every((x) => typeof x === 'string')) gemini[id] = { lines: g.lines as string[], order: nonNeg(g.order, 0) };
    }
  }
  const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  const cx = isObj(o.codex) ? o.codex : {};
  return {
    version: SAVE_VERSION,
    gemini,
    codex: { enemies: strings(cx.enemies), items: strings(cx.items), weapons: strings(cx.weapons) },
    crystals: nonNeg(o.crystals, 0),
    upgrades,
    cutscenes,
    pastShards: nonNeg(o.pastShards, 0),
    firstRunDone: o.firstRunDone === true,
    muted: o.muted === true,
    musicVolume: clampVolume(o.musicVolume, 1),
    sfxVolume: clampVolume(o.sfxVolume, 1),
    tutorialDone: o.tutorialDone === true,
    reduceFx: o.reduceFx === true,
    storyCleared: o.storyCleared === true,
    acroCleared: o.acroCleared === true,
    guideDone: o.guideDone === true,
    run: parseRun(o.run),
    history: Array.isArray(o.history) ? o.history.filter(isObj).filter((h) => typeof h.job === 'string').map(parseHistory) : [],
    overflowBest: isObj(o.overflowBest) && nonNeg(o.overflowBest.chapter, 0) > 0 && nonNeg(o.overflowBest.stage, 0) > 0 ? { chapter: nonNeg(o.overflowBest.chapter, 0), stage: nonNeg(o.overflowBest.stage, 0) } : null,
  };
}

function parseHistory(h: Record<string, unknown>): RunHistoryEntry {
  return {
    job: h.job as string,
    advancement: typeof h.advancement === 'string' ? h.advancement : null,
    overflow: h.overflow === true,
    cleared: h.cleared === true,
    chapter: nonNeg(h.chapter, 1),
    stage: nonNeg(h.stage, 1),
    playSec: nonNeg(h.playSec, 0),
    kills: nonNeg(h.kills, 0),
    bossKills: nonNeg(h.bossKills, 0),
    crystals: nonNeg(h.crystals, 0),
    at: nonNeg(h.at, 0),
  };
}

/** 런 저장: 시드·스테이지가 숫자이고 데이터가 객체일 때만 (속까지는 보지 않는다) */
function parseRun(v: unknown): RunSave | null {
  if (!isObj(v) || !isObj(v.data) || !Number.isSafeInteger(v.seed)) return null;
  const chapter = nonNeg(v.chapter, 0);
  const stage = nonNeg(v.stage, 0);
  if (chapter < 1 || stage < 1) return null;
  return { seed: v.seed as number, chapter, stage, data: v.data };
}

/** 더 깊은 스테이지 (장 → 스테이지 순) */
export function bestStage(a: { chapter: number; stage: number } | null, b: { chapter: number; stage: number }): { chapter: number; stage: number } {
  if (!a || b.chapter > a.chapter || (b.chapter === a.chapter && b.stage > a.stage)) return { chapter: b.chapter, stage: b.stage };
  return a;
}

/** 컷씬을 처음 봤으면 등록하고 true */
export function registerCutscene(s: SaveData, id: string, cut: CutIn, pages: CutPage[]): boolean {
  if (s.cutscenes[id]) return false;
  s.cutscenes[id] = { cut, pages, order: Object.keys(s.cutscenes).length };
  return true;
}

/** 제미니 대사를 처음 봤으면 현재의 기억에 등록하고 true */
export function registerGemini(s: SaveData, id: string, lines: readonly string[]): boolean {
  if (s.gemini[id]) return false;
  s.gemini[id] = { lines: [...lines], order: Object.keys(s.gemini).length };
  return true;
}

/** localStorage 같은 저장소 (테스트는 가짜를 넣는다) */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** 계정별 저장 칸 (게스트는 SAVE_KEY) */
export function accountSaveKey(nameKey: string): string {
  return `${SAVE_KEY}@${nameKey}`;
}

/** 저장 데이터 + 쓰기. 저장소를 못 쓰면(사생활 보호 모드 등) 메모리에만 둔다. 로그인하면 계정 칸으로 바꿔 쓴다 */
export class SaveStore {
  data: SaveData;
  /** 쓸 때마다 (계정 동기화가 서버에 올린다) */
  onWrite: (() => void) | null = null;

  constructor(
    private readonly store: KeyValueStore | null,
    private key = SAVE_KEY,
  ) {
    this.data = parseSave(this.read(key));
  }

  get currentKey(): string {
    return this.key;
  }

  /** 다른 저장 칸의 내용 (없으면 null) */
  read(key: string): string | null {
    try {
      return this.store?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  /** 저장 칸을 바꾼다. raw를 주면 그 내용으로 (서버에서 받은 저장), 없으면 그 칸에 있던 것으로 */
  use(key: string, raw?: string | null): void {
    this.key = key;
    this.data = parseSave(raw === undefined ? this.read(key) : raw);
    if (raw !== undefined) this.writeLocal();
  }

  write(): void {
    this.writeLocal();
    this.onWrite?.();
  }

  private writeLocal(): void {
    try {
      this.store?.setItem(this.key, JSON.stringify(this.data));
    } catch {
      // 저장 실패는 무시 (다음 쓰기에서 다시 시도)
    }
  }

  /** 디버그: 저장 초기화 */
  reset(): void {
    this.data = defaultSave();
    try {
      this.store?.removeItem(this.key);
    } catch {
      // 무시
    }
  }
}

/** 브라우저 localStorage (접근 자체가 막혀 있으면 null) */
export function browserStore(): KeyValueStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
