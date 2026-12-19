import { TrainerCharacterId } from '../types/game';
import { FUSION_FORM_LIST, HYPER_FORM_LIST, MEGA_FORM_SPECS } from '../data/gameData';

const imageCache = new Map<string, HTMLImageElement | HTMLCanvasElement>();
const pendingLoads = new Map<string, Promise<HTMLImageElement | HTMLCanvasElement>>();

function isBackgroundColor(r: number, g: number, b: number, a: number): boolean {
  if (a < 25) return true;
  // Putih murni / nyaris putih
  if (r >= 238 && g >= 238 && b >= 238) return true;
  // Pola kotak catur abu-abu/putih pada JPEG tertentu (mis. Poke Center & Mart)
  const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
  if (maxDiff <= 14 && r >= 188 && r <= 245) {
    return true;
  }
  return false;
}

function stripEdgeBackground(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx || w === 0 || h === 0) return canvas;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Cek apakah piksel sudut memang memiliki latar solid / papan catur
  const cornerIdx = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
  const hasOpaqueBgCorners = cornerIdx.some((i) => {
    return isBackgroundColor(data[i], data[i + 1], data[i + 2], data[i + 3]) && data[i + 3] > 200;
  });

  if (!hasOpaqueBgCorners) {
    return canvas;
  }

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (px: number, py: number) => {
    if (px < 0 || px >= w || py < 0 || py >= h) return;
    const pos = py * w + px;
    if (visited[pos]) return;
    const idx = pos * 4;
    if (isBackgroundColor(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;
    data[idx + 3] = 0;
    const x = pos % w;
    const y = (pos - x) / w;
    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function loadSpriteAsset(
  src: string,
  cleanBackground: boolean = true
): Promise<HTMLImageElement | HTMLCanvasElement> {
  const key = `${src}::${cleanBackground ? 'clean' : 'raw'}`;
  const cached = imageCache.get(key);
  if (cached) return Promise.resolve(cached);

  const pending = pendingLoads.get(key);
  if (pending) return pending;

  const promise = new Promise<HTMLImageElement | HTMLCanvasElement>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const result = cleanBackground ? stripEdgeBackground(img) : img;
      imageCache.set(key, result);
      pendingLoads.delete(key);
      resolve(result);
    };
    img.onerror = () => {
      pendingLoads.delete(key);
      resolve(img);
    };
    img.src = src;
  });

  pendingLoads.set(key, promise);
  return promise;
}

export function getCachedAsset(
  src: string,
  cleanBackground: boolean = true
): HTMLImageElement | HTMLCanvasElement | null {
  const key = `${src}::${cleanBackground ? 'clean' : 'raw'}`;
  const existing = imageCache.get(key);
  if (existing) return existing;
  void loadSpriteAsset(src, cleanBackground);
  return null;
}

interface TrainerDirectionalSprites {
  down: HTMLCanvasElement;
  left: HTMLCanvasElement;
  up: HTMLCanvasElement;
  right: HTMLCanvasElement;
}

interface AshFrontBackRig {
  kind: 'front_back';
  fullW: number;
  fullH: number;
  torso: HTMLCanvasElement;
  leftArm: HTMLCanvasElement;
  rightArm: HTMLCanvasElement;
  leftLeg: HTMLCanvasElement;
  rightLeg: HTMLCanvasElement;
  armTopY: number;
  armLMaxX: number;
  armRMinX: number;
  hipY: number;
  midX: number;
}

interface AshSideRig {
  kind: 'side';
  fullW: number;
  fullH: number;
  torso: HTMLCanvasElement;
  nearArm: HTMLCanvasElement;
  farArm: HTMLCanvasElement;
  nearLeg: HTMLCanvasElement;
  farLeg: HTMLCanvasElement;
  armMinX: number;
  armTopY: number;
  hipY: number;
  shoulderX: number;
  shoulderY: number;
  hipX: number;
}

interface AshRiggedSprites {
  down: AshFrontBackRig;
  up: AshFrontBackRig;
  left: AshSideRig;
  right: AshSideRig;
}

type TrainerRiggedSprites = AshRiggedSprites;

interface CharacterAssetConfig {
  frontSrc: string;
  sheetSrc: string;
  layout: 'three_col' | 'two_row';
  headHeightRatio: number;
  frontRig: {
    armLMaxRatio: number;
    armRMinRatio: number;
    armTopRatio: number;
    armBotRatio: number;
    hipRatio: number;
    torsoBotRatio: number;
  };
  backRig: {
    armLMaxRatio: number;
    armRMinRatio: number;
    armTopRatio: number;
    armBotRatio: number;
    hipRatio: number;
    torsoBotRatio: number;
  };
  sideRig: {
    leftArmMinRatio: number;
    leftArmMaxRatio: number;
    rightArmMinRatio: number;
    rightArmMaxRatio: number;
    armTopRatio: number;
    armBotRatio: number;
    hipRatio: number;
    torsoBotRatio: number;
    shoulderYRatio: number;
    hipXLeftRatio: number;
    hipXRightRatio: number;
  };
}

const CHARACTER_ASSET_CONFIGS: Record<TrainerCharacterId, CharacterAssetConfig> = {
  ash: {
    frontSrc: '/assets/aistudio/Ash_4971df5f.png',
    sheetSrc: '/assets/aistudio/Ash_3_cbe547e2.png',
    layout: 'three_col',
    headHeightRatio: 0.34,
    frontRig: {
      armLMaxRatio: 0.235,
      armRMinRatio: 0.765,
      armTopRatio: 0.355,
      armBotRatio: 0.675,
      hipRatio: 0.60,
      torsoBotRatio: 0.618,
    },
    backRig: {
      armLMaxRatio: 0.235,
      armRMinRatio: 0.765,
      armTopRatio: 0.355,
      armBotRatio: 0.675,
      hipRatio: 0.60,
      torsoBotRatio: 0.618,
    },
    sideRig: {
      leftArmMinRatio: 0.30,
      leftArmMaxRatio: 0.57,
      rightArmMinRatio: 0.43,
      rightArmMaxRatio: 0.70,
      armTopRatio: 0.35,
      armBotRatio: 0.675,
      hipRatio: 0.60,
      torsoBotRatio: 0.615,
      shoulderYRatio: 0.375,
      hipXLeftRatio: 0.48,
      hipXRightRatio: 0.52,
    },
  },
  misty: {
    frontSrc: '/assets/aistudio/misty_63279a50.webp',
    sheetSrc: '/assets/aistudio/misty_3_81f0a75c.png',
    layout: 'two_row',
    headHeightRatio: 0.31,
    frontRig: {
      armLMaxRatio: 0.23,
      armRMinRatio: 0.74,
      armTopRatio: 0.24,
      armBotRatio: 0.58,
      hipRatio: 0.50,
      torsoBotRatio: 0.515,
    },
    backRig: {
      armLMaxRatio: 0.28,
      armRMinRatio: 0.72,
      armTopRatio: 0.28,
      armBotRatio: 0.61,
      hipRatio: 0.525,
      torsoBotRatio: 0.54,
    },
    sideRig: {
      leftArmMinRatio: 0.28,
      leftArmMaxRatio: 0.62,
      rightArmMinRatio: 0.38,
      rightArmMaxRatio: 0.72,
      armTopRatio: 0.25,
      armBotRatio: 0.57,
      hipRatio: 0.50,
      torsoBotRatio: 0.515,
      shoulderYRatio: 0.28,
      hipXLeftRatio: 0.44,
      hipXRightRatio: 0.56,
    },
  },
  brock: {
    frontSrc: '/assets/aistudio/Brock_dce863fb.png',
    sheetSrc: '/assets/aistudio/Brock_3_43abed9a.png',
    layout: 'three_col',
    headHeightRatio: 0.30,
    frontRig: {
      armLMaxRatio: 0.23,
      armRMinRatio: 0.73,
      armTopRatio: 0.27,
      armBotRatio: 0.65,
      hipRatio: 0.56,
      torsoBotRatio: 0.575,
    },
    backRig: {
      armLMaxRatio: 0.22,
      armRMinRatio: 0.78,
      armTopRatio: 0.25,
      armBotRatio: 0.63,
      hipRatio: 0.56,
      torsoBotRatio: 0.575,
    },
    sideRig: {
      leftArmMinRatio: 0.28,
      leftArmMaxRatio: 0.60,
      rightArmMinRatio: 0.40,
      rightArmMaxRatio: 0.72,
      armTopRatio: 0.26,
      armBotRatio: 0.63,
      hipRatio: 0.56,
      torsoBotRatio: 0.575,
      shoulderYRatio: 0.29,
      hipXLeftRatio: 0.48,
      hipXRightRatio: 0.52,
    },
  },
};

const cachedTrainerSpritesMap = new Map<TrainerCharacterId, TrainerDirectionalSprites>();
const cachedTrainerRigsMap = new Map<TrainerCharacterId, TrainerRiggedSprites>();
const cachedTrainerHeadMap = new Map<TrainerCharacterId, HTMLCanvasElement>();
const pendingTrainerLoads = new Map<TrainerCharacterId, Promise<TrainerDirectionalSprites | null>>();

function cropCanvasRect(
  source: HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(sw));
  c.height = Math.max(1, Math.round(sh));
  const ctx = c.getContext('2d');
  if (ctx && source.width > 0 && source.height > 0) {
    ctx.drawImage(source, sx, sy, c.width, c.height, 0, 0, c.width, c.height);
  }
  return c;
}

function tintCanvasDarker(source: HTMLCanvasElement, alpha: number): HTMLCanvasElement {
  const c = cropCanvasRect(source, 0, 0, source.width, source.height);
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(18, 22, 36, ${alpha})`;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  return c;
}

function buildFrontBackRig(
  pose: HTMLCanvasElement,
  cfg: CharacterAssetConfig['frontRig']
): AshFrontBackRig {
  const w = pose.width;
  const h = pose.height;
  const armLMaxX = Math.max(4, Math.round(w * cfg.armLMaxRatio));
  const armRMinX = Math.min(w - 4, Math.round(w * cfg.armRMinRatio));
  const armTopY = Math.round(h * cfg.armTopRatio);
  const armBotY = Math.round(h * cfg.armBotRatio);
  const hipY = Math.round(h * cfg.hipRatio);
  const torsoBotY = Math.round(h * cfg.torsoBotRatio);
  const midX = Math.round(w * 0.5);

  const torso = cropCanvasRect(pose, 0, 0, w, torsoBotY);
  const tCtx = torso.getContext('2d');
  if (tCtx) {
    tCtx.clearRect(0, armTopY, armLMaxX, torsoBotY - armTopY);
    tCtx.clearRect(armRMinX, armTopY, w - armRMinX, torsoBotY - armTopY);
  }

  return {
    kind: 'front_back',
    fullW: w,
    fullH: h,
    torso,
    leftArm: cropCanvasRect(pose, 0, armTopY, armLMaxX, armBotY - armTopY),
    rightArm: cropCanvasRect(pose, armRMinX, armTopY, w - armRMinX, armBotY - armTopY),
    leftLeg: cropCanvasRect(pose, 0, hipY, midX, h - hipY),
    rightLeg: cropCanvasRect(pose, midX, hipY, w - midX, h - hipY),
    armTopY,
    armLMaxX,
    armRMinX,
    hipY,
    midX,
  };
}

function buildSideRig(
  pose: HTMLCanvasElement,
  side: 'left' | 'right',
  cfg: CharacterAssetConfig['sideRig']
): AshSideRig {
  const w = pose.width;
  const h = pose.height;
  const armMinX = Math.round(w * (side === 'left' ? cfg.leftArmMinRatio : cfg.rightArmMinRatio));
  const armMaxX = Math.round(w * (side === 'left' ? cfg.leftArmMaxRatio : cfg.rightArmMaxRatio));
  const armTopY = Math.round(h * cfg.armTopRatio);
  const armBotY = Math.round(h * cfg.armBotRatio);
  const hipY = Math.round(h * cfg.hipRatio);
  const torsoBotY = Math.round(h * cfg.torsoBotRatio);

  const nearArm = cropCanvasRect(pose, armMinX, armTopY, armMaxX - armMinX, armBotY - armTopY);
  const farArm = tintCanvasDarker(nearArm, 0.28);
  const nearLeg = cropCanvasRect(pose, 0, hipY, w, h - hipY);
  const farLeg = tintCanvasDarker(nearLeg, 0.26);

  // Bersihkan area lengan bawah di kanvas torso memakai piksel baju di kiri/kanan lengan agar tidak berbayang ganda
  const torso = cropCanvasRect(pose, 0, 0, w, torsoBotY);
  const tCtx = torso.getContext('2d');
  if (tCtx) {
    const imgData = tCtx.getImageData(0, 0, torso.width, torso.height);
    const d = imgData.data;
    const cleanStartY = Math.round(h * (cfg.armTopRatio + 0.08));
    const padMin = Math.max(0, armMinX);
    const padMax = Math.min(torso.width - 1, armMaxX);
    for (let y = cleanStartY; y < torso.height; y++) {
      let lx = Math.max(0, padMin - 2);
      while (lx > 0 && d[(y * torso.width + lx) * 4 + 3] < 80) lx--;
      let rx = Math.min(torso.width - 1, padMax + 2);
      while (rx < torso.width - 1 && d[(y * torso.width + rx) * 4 + 3] < 80) rx++;

      const lIdx = (y * torso.width + lx) * 4;
      const rIdx = (y * torso.width + rx) * 4;
      const lValid = d[lIdx + 3] > 80;
      const rValid = d[rIdx + 3] > 80;
      const span = Math.max(1, padMax - padMin);

      for (let x = padMin; x <= padMax; x++) {
        const idx = (y * torso.width + x) * 4;
        if (lValid && rValid) {
          const t = (x - padMin) / span;
          d[idx] = Math.round(d[lIdx] * (1 - t) + d[rIdx] * t);
          d[idx + 1] = Math.round(d[lIdx + 1] * (1 - t) + d[rIdx + 1] * t);
          d[idx + 2] = Math.round(d[lIdx + 2] * (1 - t) + d[rIdx + 2] * t);
          d[idx + 3] = Math.max(d[idx + 3], 255);
        } else if (lValid) {
          d[idx] = d[lIdx];
          d[idx + 1] = d[lIdx + 1];
          d[idx + 2] = d[lIdx + 2];
          d[idx + 3] = d[lIdx + 3];
        } else if (rValid) {
          d[idx] = d[rIdx];
          d[idx + 1] = d[rIdx + 1];
          d[idx + 2] = d[rIdx + 2];
          d[idx + 3] = d[rIdx + 3];
        }
      }
    }
    tCtx.putImageData(imgData, 0, 0);
  }

  return {
    kind: 'side',
    fullW: w,
    fullH: h,
    torso,
    nearArm,
    farArm,
    nearLeg,
    farLeg,
    armMinX,
    armTopY,
    hipY,
    shoulderX: (armMinX + armMaxX) * 0.5,
    shoulderY: Math.round(h * cfg.shoulderYRatio),
    hipX: Math.round(w * (side === 'left' ? cfg.hipXLeftRatio : cfg.hipXRightRatio)),
  };
}

function toCanvas(src: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  if (src instanceof HTMLCanvasElement) return src;
  const c = document.createElement('canvas');
  c.width = src.naturalWidth || src.width;
  c.height = src.naturalHeight || src.height;
  const ctx = c.getContext('2d');
  if (ctx && c.width > 0 && c.height > 0) {
    ctx.drawImage(src, 0, 0);
  }
  return c;
}

function cropRegionTight(
  source: HTMLCanvasElement,
  startX: number,
  endX: number,
  startY: number = 0,
  endY: number = source.height
): HTMLCanvasElement {
  const ctx = source.getContext('2d');
  if (!ctx || source.width === 0 || source.height === 0) return source;
  const sx = Math.max(0, Math.floor(startX));
  const sw = Math.max(1, Math.min(source.width - sx, Math.ceil(endX - sx)));
  const sy = Math.max(0, Math.floor(startY));
  const sh = Math.max(1, Math.min(source.height - sy, Math.ceil(endY - sy)));
  const data = ctx.getImageData(sx, sy, sw, sh).data;

  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    const empty = document.createElement('canvas');
    empty.width = sw;
    empty.height = sh;
    empty.getContext('2d')?.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
    return empty;
  }

  const outW = maxX - minX + 1;
  const outH = maxY - minY + 1;
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  out.getContext('2d')?.drawImage(source, sx + minX, sy + minY, outW, outH, 0, 0, outW, outH);
  return out;
}

function splitHorizontalPoses(
  bandCanvas: HTMLCanvasElement,
  expectedCount: number
): HTMLCanvasElement[] {
  const w = bandCanvas.width;
  const h = bandCanvas.height;
  const ctx = bandCanvas.getContext('2d');
  if (!ctx || w === 0 || h === 0) {
    return Array.from({ length: expectedCount }, () => bandCanvas);
  }

  const data = ctx.getImageData(0, 0, w, h).data;
  const colHasPixel = new Uint8Array(w);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        colHasPixel[x] = 1;
        break;
      }
    }
  }

  const segments: Array<{ start: number; end: number }> = [];
  let inSeg = false;
  let segStart = 0;
  for (let x = 0; x < w; x++) {
    if (colHasPixel[x] && !inSeg) {
      inSeg = true;
      segStart = x;
    } else if (!colHasPixel[x] && inSeg) {
      inSeg = false;
      if (x - segStart >= 12) {
        segments.push({ start: segStart, end: x });
      }
    }
  }
  if (inSeg && w - segStart >= 12) {
    segments.push({ start: segStart, end: w });
  }

  if (segments.length >= expectedCount) {
    const topSegs = [...segments]
      .sort((a, b) => (b.end - b.start) - (a.end - a.start))
      .slice(0, expectedCount)
      .sort((a, b) => a.start - b.start);
    return topSegs.map((seg) => cropRegionTight(bandCanvas, seg.start, seg.end));
  }

  const sliceW = w / expectedCount;
  return Array.from({ length: expectedCount }, (_, idx) =>
    cropRegionTight(bandCanvas, idx * sliceW, (idx + 1) * sliceW)
  );
}

function splitTwoRowSheet(
  sheetCanvas: HTMLCanvasElement
): [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] {
  const w = sheetCanvas.width;
  const h = sheetCanvas.height;
  const ctx = sheetCanvas.getContext('2d');
  if (!ctx || w === 0 || h === 0) {
    return [sheetCanvas, sheetCanvas, sheetCanvas];
  }

  const data = ctx.getImageData(0, 0, w, h).data;
  const rowHasPixel = new Uint8Array(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        rowHasPixel[y] = 1;
        break;
      }
    }
  }

  const rowBands: Array<{ start: number; end: number }> = [];
  let inBand = false;
  let bandStart = 0;
  for (let y = 0; y < h; y++) {
    if (rowHasPixel[y] && !inBand) {
      inBand = true;
      bandStart = y;
    } else if (!rowHasPixel[y] && inBand) {
      inBand = false;
      if (y - bandStart >= 20) {
        rowBands.push({ start: bandStart, end: y });
      }
    }
  }
  if (inBand && h - bandStart >= 20) {
    rowBands.push({ start: bandStart, end: h });
  }

  let topBand: { start: number; end: number };
  let botBand: { start: number; end: number };
  if (rowBands.length >= 2) {
    const picked = [...rowBands]
      .sort((a, b) => (b.end - b.start) - (a.end - a.start))
      .slice(0, 2)
      .sort((a, b) => a.start - b.start);
    topBand = picked[0];
    botBand = picked[1];
  } else {
    const midY = Math.floor(h / 2);
    topBand = { start: 0, end: midY };
    botBand = { start: midY, end: h };
  }

  const topCanvas = cropCanvasRect(sheetCanvas, 0, topBand.start, w, topBand.end - topBand.start);
  const [left, right] = splitHorizontalPoses(topCanvas, 2);
  const up = cropRegionTight(sheetCanvas, 0, w, botBand.start, botBand.end);
  return [left, up, right];
}

export function loadTrainerDirectionalSprites(
  characterId: TrainerCharacterId = 'ash'
): Promise<TrainerDirectionalSprites | null> {
  const existing = cachedTrainerSpritesMap.get(characterId);
  if (existing) return Promise.resolve(existing);

  const pending = pendingTrainerLoads.get(characterId);
  if (pending) return pending;

  const cfg = CHARACTER_ASSET_CONFIGS[characterId] || CHARACTER_ASSET_CONFIGS.ash;
  const promise = Promise.all([
    loadSpriteAsset(cfg.frontSrc, true),
    loadSpriteAsset(cfg.sheetSrc, true),
  ])
    .then(([frontAsset, sheetAsset]) => {
      const frontCanvas = toCanvas(frontAsset);
      const sheetCanvas = toCanvas(sheetAsset);
      if (frontCanvas.width === 0 || sheetCanvas.width === 0) {
        pendingTrainerLoads.delete(characterId);
        return null;
      }
      const down = cropRegionTight(frontCanvas, 0, frontCanvas.width);
      const [left, up, right] =
        cfg.layout === 'two_row'
          ? splitTwoRowSheet(sheetCanvas)
          : (splitHorizontalPoses(sheetCanvas, 3) as [
              HTMLCanvasElement,
              HTMLCanvasElement,
              HTMLCanvasElement,
            ]);

      const sprites: TrainerDirectionalSprites = { down, left, up, right };
      const rigs: TrainerRiggedSprites = {
        down: buildFrontBackRig(down, cfg.frontRig),
        up: buildFrontBackRig(up, cfg.backRig),
        left: buildSideRig(left, 'left', cfg.sideRig),
        right: buildSideRig(right, 'right', cfg.sideRig),
      };

      cachedTrainerSpritesMap.set(characterId, sprites);
      cachedTrainerRigsMap.set(characterId, rigs);
      pendingTrainerLoads.delete(characterId);
      return sprites;
    })
    .catch(() => {
      pendingTrainerLoads.delete(characterId);
      return null;
    });

  pendingTrainerLoads.set(characterId, promise);
  return promise;
}

export function getCachedTrainerSprites(
  characterId: TrainerCharacterId = 'ash'
): TrainerDirectionalSprites | null {
  const cached = cachedTrainerSpritesMap.get(characterId);
  if (cached) return cached;
  void loadTrainerDirectionalSprites(characterId);
  return null;
}

export function getCachedTrainerRigs(
  characterId: TrainerCharacterId = 'ash'
): TrainerRiggedSprites | null {
  const cached = cachedTrainerRigsMap.get(characterId);
  if (cached) return cached;
  void loadTrainerDirectionalSprites(characterId);
  return null;
}

export function getCachedTrainerHead(
  characterId: TrainerCharacterId = 'ash'
): HTMLCanvasElement | null {
  const existing = cachedTrainerHeadMap.get(characterId);
  if (existing) return existing;

  const sprites = cachedTrainerSpritesMap.get(characterId);
  if (!sprites) {
    void loadTrainerDirectionalSprites(characterId);
    return null;
  }

  const cfg = CHARACTER_ASSET_CONFIGS[characterId] || CHARACTER_ASSET_CONFIGS.ash;
  const down = sprites.down;
  const w = down.width;
  const h = down.height;
  const headHeight = Math.round(h * cfg.headHeightRatio);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = headHeight;
  const ctx = canvas.getContext('2d');
  if (ctx && w > 0 && headHeight > 0) {
    ctx.drawImage(down, 0, 0, w, headHeight, 0, 0, w, headHeight);
  }
  cachedTrainerHeadMap.set(characterId, canvas);
  return canvas;
}

const WORLD_TILESET_PATH = '/assets/aistudio/tileset-1_8bb36b33.png';
const WORLD_TILESET_2_PATH = '/assets/aistudio/tileset-2_9d72099b.png';
const WORLD_TILESET_3_PATH = '/assets/aistudio/tileset-3_964fe895.png';
const WORLD_TILESET_4_PATH = '/assets/aistudio/tileset-4_4b3cb7f2.png';
const WORLD_TILESET_5_PATH = '/assets/aistudio/tileset-5_a54a7d87.png';

const MEGA_SPRITE_PATHS = MEGA_FORM_SPECS.map((m) => m.spritePath);
const FUSION_SPRITE_PATHS = FUSION_FORM_LIST.map((f) => f.spritePath);
const HYPER_SPRITE_PATHS = HYPER_FORM_LIST.map((h) => h.spritePath);

let mapsPreloaded = false;

export function preloadWorldMaps(): void {
  if (mapsPreloaded) return;
  mapsPreloaded = true;
  // Muat tileset induk untuk seluruh 7 area dan 4 bangunan tanpa stripEdgeBackground
  void loadSpriteAsset(WORLD_TILESET_PATH, false);
  void loadSpriteAsset(WORLD_TILESET_2_PATH, false);
  void loadSpriteAsset(WORLD_TILESET_3_PATH, false);
  void loadSpriteAsset(WORLD_TILESET_4_PATH, false);
  void loadSpriteAsset(WORLD_TILESET_5_PATH, false);
  // Muat sprite Mega/Primal, Fusion, & Hyper agar siap tampil seketika saat transformasi di pertarungan
  MEGA_SPRITE_PATHS.forEach((path) => {
    void loadSpriteAsset(path, false);
  });
  FUSION_SPRITE_PATHS.forEach((path) => {
    void loadSpriteAsset(path, false);
  });
  HYPER_SPRITE_PATHS.forEach((path) => {
    void loadSpriteAsset(path, false);
  });
  // Muat sprite karakter utama
  void loadTrainerDirectionalSprites('ash');
  void loadTrainerDirectionalSprites('misty');
  void loadTrainerDirectionalSprites('brock');
}

