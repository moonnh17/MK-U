/** 오버플로우 모드 (무한 모드) 데이터 */
import type { GradeId, TagId } from './common';
import type { SpaceCutDef } from './skills';

/** 4장부터 무작위로 뽑는 장 하나 */
export interface OverflowThemeDef {
  id: string;
  /** 표 조회 기준 장(1~3): 타일·음악·엘리트·조우·상자 표·X-2 보스 */
  chapter: number;
  /** 웨이브를 가져올 장 (여러 장이면 섞인다) */
  waveChapters: number[];
  weight: number;
  /** 오버플로우 전용 맵(임시)인지. 표시·통계용 */
  dedicated?: boolean;
  /** 방 바닥 색을 덮는 틴트 (없으면 기준 장 색 그대로) */
  tint?: string;
}

/** 고정 보스 칸. chapter 또는 everyChapters 중 하나 */
export interface OverflowFixedBossDef {
  chapter?: number;
  /** 이 수의 배수인 장 (3의 배수 장 X-5 마기카이저) */
  everyChapters?: number;
  stage: number;
  /** 보스 id. '@theme'이면 그 장(기준 장)의 보스 */
  boss: string;
  /** 한 런에 한 번만 */
  once?: boolean;
}

export interface OverflowScaleDef {
  /** 4장부터 적용. 적 자기 장 → 3장 수준으로 맞추는 배율 */
  tierToChapter3: Record<string, { hp: number; damage: number }>;
  /** 4장부터 장마다 더하는 비율 (4장 = 1번) */
  growthPerChapter: { hp: number; damage: number };
  /** 보스 피해 단계 (본편 스테이지 배율, DECISIONS 2026-11-06) */
  bossDamageTier: Record<string, number>;
  /** 같은 칸 3장 보스에 맞춘 뒤 더 곱하는 체력 (헥타르 미모사: 매우 강하게) */
  bossHpBonus?: Record<string, number>;
}

export interface OverflowData {
  /** 고정 순서로 진행하는 장 수 (1~3장) */
  fixedChapters: number;
  themes: OverflowThemeDef[];
  /** X-2·X-5 보스 풀 (스테이지 번호 → 보스 id) */
  bossPools: Record<string, string[]>;
  fixedBosses: OverflowFixedBossDef[];
  /** 아직 전투가 없는 보스 → 임시로 대신 나올 보스 */
  placeholderBosses: Record<string, string>;
  /** 보스 표시 이름 키 (임시 보스가 대신 나와도 이름은 이것) */
  bossNameKeys: Record<string, string>;
  scale: OverflowScaleDef;
  /** 실험장 오버플로우 포털 색 */
  portalColor: string;
  /** 테마 틴트를 방 바닥 위에 덮는 불투명도 */
  themeTintAlpha: number;
  /** 디버그 스테이지 이동 목록에 더 보일 장 수 */
  debugExtraChapters: number;
  evolution: EvolutionData;
  mimosa: MimosaData;
  acro: AcroData;
  kaiserLearning: KaiserLearningData;
  paths: AwakenedPathsData;
}

// ---------- 각성자의 길 (오버플로우 전용) ----------

export type PathId = 'rasalgethi' | 'sirius' | 'regulus' | 'betelgeuse' | 'atria';

/**
 * 길 하나. values: 레벨마다 더하는 값 (레벨 × 값, caps가 있으면 그 위로 못 감).
 * rasalgethi: meleeDamage·lifesteal, convertRatio(다른 피해 증가 → 근접 피해 비율) / sirius: uniqueWeight(아이템·무기 유니크 가중치), mythicChance /
 * regulus: coinGain·crystalGain·damagePerCoin(마기 입자 1개당 주는 피해) / betelgeuse: skillDamage·skillCooldown·magicEcho(스킬 적중 피해 × (1+마기 피해) 비율 추가) /
 * atria: perSkillDamage(보유 스킬 하나당 스킬 피해), activeSlots·cardCount
 */
export interface PathDef {
  id: PathId;
  nameKey: string;
  descKey: string;
  color: string;
  iconKey: string;
  values: Record<string, number>;
  caps?: Record<string, number>;
  convertRatio?: number;
  activeSlots?: number;
  cardCount?: number;
}

/** 해킹 상점 (레굴루스): 살 때마다 value씩, 값은 baseCost × growth^산 횟수 (반올림) */
export interface HackDef {
  id: string;
  kind: 'damage' | 'enemyHp' | 'enemyDamage' | 'coinGain';
  value: number;
  baseCost: number;
  growth: number;
  /** 최대 구매 횟수 (없으면 무한) */
  max?: number;
}

export interface AwakenedPathsData {
  /** 첫 선택에 보이는 길 수 */
  offerCount: number;
  /** 레벨 표시 상한 (넘으면 99+, 효과는 계속 오른다) */
  displayMaxLevel: number;
  paths: PathDef[];
  hacks: HackDef[];
}

/** 재현 실험이 스킬을 보스 규모로 따라 하는 모양 */
export type ReplicaKind = 'turret' | 'mines' | 'beam' | 'artillery' | 'wave' | 'slash' | 'barrage';

export interface MimosaPatternDef {
  id: 'drones' | 'gridDrop' | 'field' | 'scan' | 'call' | 'gridShift' | 'pulse' | 'satellite' | 'laser' | 'purge' | 'sample' | 'control' | 'collect' | 'replica' | 'thunder' | 'predict' | 'keraunos';
  phases: number[];
  weight: number;
  cooldownSec: number;
  durationSec: number;
  /** 방 전체를 노리는 광범위 공격 (예고 warnSec 1초 이상, 안전 구역 보장) */
  wide?: boolean;
  warnSec?: number;
}

export interface MimosaTamperTiming {
  quietSec: number;
  telegraphSec: number;
  activeSec: number;
  rollbackSec: number;
}

/** 4-5 헥타르 학파 연구원 미모사 (제안, 수치 임시) */
export interface MimosaData {
  enemyId: string;
  /** 체력 비율 문턱 (2페이즈·3페이즈) */
  phases: number[];
  firstDelaySec: number;
  gapSec: Record<string, number>;
  transitionSec: number;
  grid: { cellPx: number; dropRatio: number; dropWarnSec: number; dropDamage: number; shiftBandCols: number; shiftSteps: number; shiftWarnSec: number; shiftGapSec: number; shiftDamage: number; purgeSafeCells: number; purgeWarnSec: number; purgeHighlightSec: number; purgeDamage: number; color: string; lineAlpha: number };
  scan: { width: number; speedSlow: number; speedFast: number; gaps: number; gapPx: number; warnSecSlow: number; warnSecFast: number; damage: number; color: string };
  drones: { countByPhase: Record<string, number>; orbitRadius: number; orbitSec: number; spinPerSec: number; volleys: number; volleyGapSec: number; shotSpeed: number; shotRange: number; damage: number; spriteKey: string; size: number };
  field: { hp: number; takenMul: number; countByPhase: Record<string, number>; offset: number; ringSpeed: number; ringThickness: number; ringDamage: number; pushPx: number; color: string };
  pulse: { rings: number; gapSec: number; thickness: number; moveSec: number; toR: number; gapDeg: number; damage: number; warnSec: number; color: string };
  satellite: { count: number; maxCount: number; radius: number; warnSec: number; stepSec: number; damage: number; color: string };
  laser: { covers: number; coverW: number; coverH: number; chargeSec: number; damage: number; color: string; coverColor: string };
  call: { enemies: string[]; maxAlive: number };
  patterns: MimosaPatternDef[];
  tamper: { patchNote: MimosaTamperTiming & { rules: ('invertX' | 'invertY' | 'invertXY' | 'gravity')[] }; slotShuffle: MimosaTamperTiming; computeError: MimosaTamperTiming };
  /** 페이즈 → 변조 사이 간격 [최소, 최대] */
  tamperEverySec: Record<string, [number, number]>;
  glitch: { glyphs: string; nameRatio: number; jitterPx: number; jitterPxReduced: number; flickerHz: number; flickerHzReduced: number; alphaMin: number; lines: number };
  observation: { groups: Record<string, 'hp' | 'attack' | 'speed'>; perStack: { hp: number; attack: number; speed: number }; max: { hp: number; attack: number; speed: number } };
  intro: { breakSec: number; portalSec: number; descendSec: number; topOffset: number; bandSec: number; debris: number; color: string; portalKey: string; portalPx: number };
  death: { cracks: number; sec: number; color: string };
  color: string;
  /** 패턴 그림 (art.json 키)과 화면 크기(px) */
  /** 실험 샘플 투여 (디버프 아이템): 페이즈별 개수, 예고·고임 시간, 반경, 피해, 날아가는 높이, 아이콘 크기 */
  sample: { count: Record<string, number>; warnSec: number; lingerSec: number; radius: number; damage: number; flightPx: number; iconPx: number; color: string };
  /** 페이즈마다 바닥 격자 색과 4페이즈 암전 (1 통제 실험 · 2 변수 통제 · 3 재현 실험 · 4 관측 종료) */
  phaseLook: { gridColors: string[]; warnColor: string; darkAlpha: number };
  /** 대조군/실험군 (1페이즈): 방을 반으로 나눠 '실험군' 쪽에만 격자 낙하가 쏟아지고, swaps번 서로 바뀐다 */
  control: { swaps: number; stepSec: number; warnSec: number; ratio: number; damage: number };
  /** 표본 채집 (2페이즈): 집게 광선이 플레이어를 표시 칸으로 끌어당긴 뒤 그 둘레에 격자 낙하 */
  collect: { aimSec: number; pullSec: number; pullSpeed: number; warnSec: number; radiusCells: number; damage: number; color: string };
  /**
   * 재현 실험 (3·4페이즈): 플레이어 장착 스킬 fromPlayer개 + 다른 직업 스킬로 총 total개를 골라 돌아가며 보스 규모로 재현.
   * map: 스킬 id → 재현 모양 (없으면 fallback). 4페이즈는 boost배
   */
  replica: {
    fromPlayer: number;
    total: number;
    boost: number;
    fallback: ReplicaKind;
    map: Record<string, ReplicaKind>;
    hologramPx: number;
    turret: { count: number; liveSec: number; fireEverySec: number; burst: number; spreadDeg: number; speed: number; range: number; damage: number };
    mines: { count: number; radius: number; warnSec: number; stepSec: number; damage: number };
    beam: { count: number; spreadDeg: number; length: number; width: number; warnSec: number; liveSec: number; damage: number };
    artillery: { count: number; radius: number; warnSec: number; stepSec: number; damage: number };
    wave: { rings: number; gapSec: number; toR: number; moveSec: number; thickness: number; gapDeg: number; warnSec: number; damage: number };
    slash: { sweeps: number; radius: number; arcDeg: number; warnSec: number; gapSec: number; damage: number };
    barrage: { waves: number; count: number; gapSec: number; spin: number; speed: number; range: number; damage: number };
  };
  /** 벼락 실증 (3페이즈): 낙뢰가 플레이어를 strikes번 쫓은 뒤 화면을 가르는 절단 한 줄 */
  thunder: { strikes: number; stepSec: number; warnSec: number; radius: number; damage: number; cutWarnSec: number; cutWidthPx: number; cutDamage: number; color: string };
  /** 예측 사격 (4페이즈): 플레이어가 갈 자리(속도 × lead)를 향해 여러 포구에서 일제 사격 */
  predict: { volleys: number; gapSec: number; lead: number; emitters: number; perEmitter: number; spreadDeg: number; speed: number; range: number; damage: number };
  /** 케라우노스 (4페이즈): 방을 사선으로 가르는 절단 lines줄. 벼락 궁극기와 같은 화면 절단 */
  keraunos: { lines: number; warnSec: number; widthPx: number; damage: number; spaceCut: SpaceCutDef };
  /** 실험 종료 (마지막 발악): 체력 hpRatio 아래에서 한 번, countdownSec 동안 장비 과부하(격자 낙하·펄스를 everySec마다) 뒤 최종 정리 */
  finale: { hpRatio: number; countdownSec: number; everySec: number };
  art: {
    drone: string; shot: string; cube: string; slam: string; beam: string; reticle: string; cover: string; dome: string; emp: string; warp: string; rune: string;
    dronePx: number; cubePx: number; slamPx: number; beamGap: number; beamPx: number; reticlePx: number; maxGridFx: number; domePx: number; empPx: number; warpPx: number; runePx: number;
  };
}

/** 진화 효과 수치 (중첩 n마다: 배율 항목은 (1+값)^n, 나머지는 값 × n) */
export interface EvolutionEffects {
  hpMul?: number;
  moveMul?: number;
  damageMul?: number;
  attackSpeedMul?: number;
  /** 방 적 수 배율 (군체 증식) */
  countMul?: number;
  defense?: number;
  knockbackRes?: number;
  /** regenEverySec마다 최대 체력 비율 */
  regenPct?: number;
  explodeDamage?: number;
  splitChance?: number;
  /** 주변 적 사망 시 공격·이동 강화 */
  predatorMul?: number;
  /** 치명상을 버티고 남는 체력 비율 */
  immortalHp?: number;
  /** 과부하 중 공격력·공격속도 증가 */
  overloadMul?: number;
  /** 변이 융합: 다른 공용 진화 중첩을 (1 + fusionPerStack × 이 값 × 중첩)배로 */
  fusion?: number;
  adaptPerHit?: number;
  adaptMax?: number;
}

export type EvolutionTarget = 'common' | 'boss';

export interface EvolutionDef {
  id: string;
  /** common: 일반 적·엘리트 / boss: 보스·히든보스 */
  target: EvolutionTarget;
  grade: Exclude<GradeId, 'mythic' | 'unique'>;
  effects: EvolutionEffects;
  explode?: { radius: number; warnSec: number; color: string };
  split?: { count: number; hpMul: number; scale: number };
  predator?: { radius: number; sec: number; color: string };
  overload?: { cycleSec: number; activeSec: number; color: string };
}

/** 유니크 진화: 고르면 그 변형 적이 모든 맵에 추가된다 */
export interface EvolutionUniqueDef {
  id: string;
  enemy: string;
  /** 바탕 종 */
  base: string;
}

export type EvolutionRewardDef =
  | { id: string; kind: 'coins'; amount: number }
  | { id: string; kind: 'heal'; amount: number }
  | { id: string; kind: 'skillLevelUp'; amount: number }
  | { id: string; kind: 'skillCard'; amount: number }
  | { id: string; kind: 'crystals'; amount: number }
  | { id: string; kind: 'weaponChest'; tier: string }
  | { id: string; kind: 'itemChest'; weights: Partial<Record<GradeId, number>> }
  | { id: string; kind: 'item'; weights: Partial<Record<GradeId, number>> };

export interface EvolutionData {
  gradeWeights: Record<'common' | 'rare' | 'legendary' | 'unique', number>;
  cardCount: number;
  maxStacks: number;
  /** 공용 진화를 받지 않는 적 */
  commonExempt: string[];
  fusionPerStack: number;
  /** maxWave: 군체 증식·유니크를 더한 뒤 한 웨이브 적 수 상한 (모바일 부하) */
  caps: { defense: number; regenPerSec: number; knockbackRes: number; splitChance: number; splitAlive: number; evoBlasts: number; evoBullets: number; maxWave: number };
  evolutions: EvolutionDef[];
  regenEverySec: number;
  uniques: EvolutionUniqueDef[];
  /** 전투 칸 웨이브마다 고른 유니크 변형이 한 마리 더해질 확률 */
  uniqueSpawnChance: number;
  /** 소진 대비: 공용·보스 진화가 모두 최대면 무한히 쌓는 카드 (일반 적 대상) */
  overloadCard: { id: string; effects: EvolutionEffects };
  rewards: Record<'common' | 'rare' | 'legendary' | 'unique', EvolutionRewardDef[]>;
  /** 다음 스테이지 시작방에 떨어뜨리는 상자 간격 */
  dropOffsetPx: number;
}

export type AcroPatternId = 'petra' | 'claves' | 'triple' | 'echo' | 'causality' | 'paradox' | 'spacetime' | 'shards' | 'brand' | 'rewind' | 'summon' | 'crossCut' | 'riftChain';

export interface AcroPatternDef {
  id: AcroPatternId;
  phases: number[];
  weight: number;
  cooldownSec: number;
  durationSec: number;
}

/** 7-5 아크로 학파 연구원 미모사 (제안, 수치 임시). 시간·공간에 손대는 정체 공개 보스 */
export interface AcroData {
  enemyId: string;
  /** 체력 비율 문턱 (2·3·4페이즈). 마지막 문턱이 합 겨루기 → 살의의 공간 */
  phases: number[];
  firstDelaySec: number;
  gapSec: Record<string, number>;
  transitionSec: number;
  color: string;
  intro: { riftSec: number; appearSec: number; bandSec: number; riftPx: number };
  /** 순간이동: 사라짐·나타남 시간, 플레이어와의 거리, 방 가장자리 여백 */
  blink: { vanishSec: number; appearSec: number; minDistPx: number; maxDistPx: number; edgePx: number };
  patterns: AcroPatternDef[];
  /** 페이즈마다 미모사를 감싸는 기운 색 (1~4) */
  auraColors: string[];
  /**
   * 공간격[Petra]: 플레이어를 지나는 선 n개. 맞으면 최대 체력 × ratio (피해 감소 무시, 회피 무적·막기로는 피한다).
   * linger: 이 페이즈부터 벤 자국이 sec초 남아 닿으면 tickDamage (방을 나누는 벽)
   */
  petra: {
    linesByPhase: Record<string, number>;
    warnSec: number;
    widthPx: number;
    ratioByPhase: Record<string, number>;
    lengthPx: number;
    stepSec: number;
    glow: string;
    /** 화면 절단 연출 (벼락과 같은 셰이더, glow로 붉게) */
    spaceCut: SpaceCutDef;
    linger: { fromPhase: number; sec: number; widthPx: number; tickDamage: number; tickSec: number };
  };
  /**
   * 시간격[Claves]: 시간을 베는 선. 맞으면 rewindSec초 전 자리로 되감기고 장착 스킬 재사용 대기 +cooldownSec,
   * stopSec 동안 멈춘다. 벤 자리는 seamSec 동안 '시간의 틈'으로 남아 지나는 탄(적·플레이어)을 멈춰 둔다
   */
  claves: { linesByPhase: Record<string, number>; warnSec: number; widthPx: number; damage: number; lengthPx: number; rewindSec: number; cooldownSec: number; stopSec: number; seamSec: number; seamWidthPx: number; color: string };
  /** 개벽·역천·창세: 세로 베기 → 역방향 휘두르기(부채꼴) → 십자 베기 */
  triple: { warnSec: number; gapSec: number; lineWidthPx: number; lineLengthPx: number; sweepRadius: number; sweepDeg: number; damage: number };
  /** 잔상 재생: blinks번 베며 잔상을 남기고, replaySec 뒤 잔상들이 같은 선을 다시 벤다 */
  echo: { blinks: number; gapSec: number; warnSec: number; replaySec: number; replayWarnSec: number; damage: number; widthPx: number; lengthPx: number; ghostAlpha: number };
  /** 인과 역전: recordSec 동안 받은 실제 피해를 기록해 ratio만큼 방 전체 충격파로 되돌린다 */
  causality: { recordSec: number; warnSec: number; ratio: number; min: number; max: number; ringSec: number; thickness: number; gapDeg: number };
  /** 특이점 실험 : 역설 — 끌어당긴 뒤 결과 룰렛 */
  paradox: {
    pullSec: number;
    pullSpeed: number;
    rollSec: number;
    weights: Record<'collapse' | 'multiply' | 'mutate' | 'overload' | 'fail', number>;
    collapse: { radius: number; damage: number };
    multiply: { count: number; spreadPx: number; radius: number; damage: number; stepSec: number };
    mutate: { waves: number; count: number; speed: number; range: number; damage: number; gapSec: number };
    overload: { beams: number; length: number; width: number; spin: number; liveSec: number; damage: number };
    fail: { exposeSec: number; takenMul: number };
  };
  /** 시공 동시 절단 (4페이즈): 공간격 petraLines + 시간격 한 줄을 함께 */
  spacetime: { petraLines: number; warnSec: number };
  /** 붉은 허공: 4페이즈 동안 안전 구역이 fullSec에 걸쳐 maxInset만큼 줄고, 밖에 있으면 tickDamage */
  voidShrink: { fullSec: number; maxInset: number; tickDamage: number; tickSec: number; color: string };
  /** 마지막 발악: 체력 hpRatio 아래에서 한 번, 패턴들을 gapSec 간격으로 몰아 쓴다 */
  finale: { hpRatio: number; patterns: AcroPatternId[]; gapSec: number };
  /** 페이즈 전환 연출: 2 시간 정지(회색·시곗바늘), 3 공간 접기(바닥이 갈라짐) */
  phaseFx: { timeStopSec: number; desaturate: number; crackLines: number; crackColor: string };
  shards: { countByPhase: Record<string, number>; waves: number; waveGapSec: number; speed: number; range: number; damage: number; gapDeg: number };
  /** 각인: 맞으면 디버프 아이템 (아크로) */
  brand: { countByPhase: Record<string, number>; warnSec: number; stepSec: number; radius: number; damage: number; spreadPx: number };
  /** 되감기: 퍼진 탄이 멈췄다가 미모사에게 되돌아온다 */
  rewind: { count: number; speed: number; range: number; freezeSec: number; returnSpeed: number; damage: number };
  /** 맵 곳곳 소환: 다른 칸으로 함께 넘어가 그 장(테마)의 잡몹과 보스를 부른다 */
  summon: {
    normalsByPhase: Record<string, number>;
    bossHpMul: number;
    bossDamageMul: number;
    timeoutSec: number;
    hopSec: number;
    themeChapters: number[];
    excludeBosses: string[];
    overlayAlpha: number;
    /** 소환체가 있는 동안 미모사 받는 피해 배율 */
    guardMul: number;
    attackGapSec: number;
    spreadPx: number;
  };
  /**
   * 3→4 전환 시네마틱: 확대해 보스방에서 introClashes번 → 맵 곳곳에서 hops번(간격 start→end로 줄고, 카메라 introZoom→zoomTo,
   * 스테이지 표시의 숫자가 labelGrowth^i자리로 늘다 labelDigits자리면 ∞, whiteFrom부터 하얘짐) → 새하얗게 whiteHoldSec → 걷히며 최종전(체력 refillSec에 가득)
   */
  clash: {
    introSec: number; introZoom: number; introClashes: number; introGapSec: number; introGapPx: number; introHitstopSec: number;
    hops: number; startGapSec: number; endGapSec: number; hopGapPx: number; hitstopSec: number; zoomTo: number; flashAlpha: number; skillEvery: number;
    labelGrowth: number; labelDigits: number; whiteFrom: number; whiteMax: number; whiteHoldSec: number; revealZoom: number; revealSec: number; refillSec: number;
  };
  /** 3페이즈 무너진 붉은 공간 */
  redSpace: { floorKey: string; /** 바닥을 어둡게 (위험 표시가 잘 보이게) */ floorTint: string; voidColor: string; edgeColor: string; rubble: number; rubbleColor: string; voidPad: number };
  crossCut: { lines: number; warnSec: number; widthPx: number; damage: number; lengthPx: number };
  riftChain: { blinks: number; gapSec: number; ringR: number; ringSec: number; ringThickness: number; damage: number; gapDeg: number };
  art: { blink: string; blinkRing: string; slash: string; shard: string; mark: string; burst: string; portal: string; implode: string; blinkPx: number; slashPx: number; markPx: number; burstPx: number; portalPx: number };
}

/** 오버플로우 마기카이저 학습 변형 (제안, 임시): 많이 쓴 계열의 피해를 덜 받고 맞서는 반응이 붙는다 */
export interface KaiserVariantDef {
  id: string;
  /** 이 태그들을 맞힌 수의 합으로 고른다 */
  tags: TagId[];
  nameKey: string;
  /** 태그별 받는 피해 배율 */
  takenMul: Partial<Record<TagId, number>>;
  /** 원거리 반사: 맞을 때 chance로 플레이어에게 탄을 되쏜다 */
  reflect?: { chance: number; speed: number; range: number; damage: number };
  /** 충격 갑주: 근접으로 맞으면 (재사용 대기) 둘레에 충격파 고리 + 밀어냄 */
  shock?: { cooldownSec: number; radius: number; thickness: number; damage: number; pushPx: number };
  /** 마기 흡수: 마기·기술로 hits번 맞으면 사방으로 흡수한 마기를 방출 */
  absorb?: { hits: number; count: number; speed: number; range: number; damage: number };
}

export interface KaiserLearningData {
  bossId: string;
  /** 이만큼 맞혀야 변형이 붙는다 */
  minHits: number;
  color: string;
  variants: KaiserVariantDef[];
}
