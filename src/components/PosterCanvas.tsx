"use client";

import { useRef, useEffect, useCallback } from "react";

// ── Poster dimensions ─────────────────────────────────────────────────────────
const W = 1200;
const H = 1800;

// ── Sphere config ─────────────────────────────────────────────────────────────
const SUBDIVISION = 0;
const EDGE_SAMPLES = 21;
const PANEL_GAP = 3;
const SPHERE_R = 230;
const SPHERE_CX = W / 2;
const SPHERE_CY = 410;
const PERSPECTIVE = 3.5;

// ── Grid ──────────────────────────────────────────────────────────────────────
const DOT_SPACING = 22;
const GRID_OPACITY = 0.15;

// ── Geodesic math ─────────────────────────────────────────────────────────────
type V3 = [number, number, number];

function norm(v: V3): V3 {
  const l = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
  return [v[0] / l, v[1] / l, v[2] / l];
}

function buildGeodesic(sub: number): { verts: V3[]; tris: [number, number, number][] } {
  const t = (1 + Math.sqrt(5)) / 2;
  let verts: V3[] = ([ [-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0], [0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t], [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1] ] as V3[]).map(norm);
  let tris: [number,number,number][] = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
  ];
  for (let s = 0; s < sub; s++) {
    const cache = new Map<string,number>();
    const next: [number,number,number][] = [];
    const mid = (a: number, b: number) => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (cache.has(key)) return cache.get(key)!;
      const m: V3 = [(verts[a][0]+verts[b][0])/2,(verts[a][1]+verts[b][1])/2,(verts[a][2]+verts[b][2])/2];
      const i = verts.length; verts.push(norm(m)); cache.set(key, i); return i;
    };
    for (const [a,b,c] of tris) { const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a); next.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]); }
    tris = next;
  }
  return { verts, tris };
}

function buildPanelPoints(sub: number, samples: number, gap: number): V3[] {
  const { verts, tris } = buildGeodesic(sub);
  const seen = new Set<string>(); const pts: V3[] = [];
  const N = samples + 1;
  const add = (p: V3) => { const k=`${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)}`; if(seen.has(k))return; seen.add(k); pts.push(p); };
  for (const [ai,bi,ci] of tris) {
    const a=verts[ai],b=verts[bi],c=verts[ci];
    for (let i=gap; i<N-gap+1; i++) for (let j=gap; j<N-i-gap+1; j++) {
      const u=i/N,v=j/N,w=1-u-v;
      add(norm([a[0]*u+b[0]*v+c[0]*w, a[1]*u+b[1]*v+c[1]*w, a[2]*u+b[2]*v+c[2]*w]));
    }
  }
  return pts;
}

const POINTS = buildPanelPoints(SUBDIVISION, EDGE_SAMPLES, PANEL_GAP);

// ── Rotation matrix helpers (world-space drag) ────────────────────────────────
// Stored as flat [r00,r01,r02, r10,r11,r12, r20,r21,r22]
type Mat3 = number[];


function matMul(A: Mat3, B: Mat3): Mat3 {
  return [
    A[0]*B[0]+A[1]*B[3]+A[2]*B[6], A[0]*B[1]+A[1]*B[4]+A[2]*B[7], A[0]*B[2]+A[1]*B[5]+A[2]*B[8],
    A[3]*B[0]+A[4]*B[3]+A[5]*B[6], A[3]*B[1]+A[4]*B[4]+A[5]*B[7], A[3]*B[2]+A[4]*B[5]+A[5]*B[8],
    A[6]*B[0]+A[7]*B[3]+A[8]*B[6], A[6]*B[1]+A[7]*B[4]+A[8]*B[7], A[6]*B[2]+A[7]*B[5]+A[8]*B[8],
  ];
}

// Rotation around world X axis (tilt up/down)
function rotX(a: number): Mat3 {
  const c=Math.cos(a), s=Math.sin(a);
  return [1,0,0, 0,c,-s, 0,s,c];
}

// Rotation around world Y axis (spin left/right)
function rotY(a: number): Mat3 {
  const c=Math.cos(a), s=Math.sin(a);
  return [c,0,s, 0,1,0, -s,0,c];
}

function applyMat(R: Mat3, v: V3): V3 {
  return [R[0]*v[0]+R[1]*v[1]+R[2]*v[2], R[3]*v[0]+R[4]*v[1]+R[5]*v[2], R[6]*v[0]+R[7]*v[1]+R[8]*v[2]];
}

// Initial orientation — slight tilt so it looks natural on load
function initialMatrix(): Mat3 {
  return matMul(rotX(0.25), rotY(0.5));
}

// ── Draw helpers ──────────────────────────────────────────────────────────────
function metalGrad(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const g = ctx.createLinearGradient(x, y - size, x, y + size * 0.2);
  g.addColorStop(0, "#e8e8e8");
  g.addColorStop(1, "#959595");
  return g;
}

// Matches the hero h1 exactly:
// - 2 extrusion layers at (-1,-1 scaled) offsets going down-left
// - soft drop shadow below
// - subtle white lift above
// - gradient #e8e8e8 → #959595
function drawExtrudedText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, s: number) {
  ctx.save();
  ctx.font = `900 ${size}px 'Space Grotesk', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Extrusion: 2 layers, down-left direction (matches hero -1px x, +1px y per step)
  ctx.fillStyle = "#383838";
  ctx.fillText(text, x - 2 * s, y + 2 * s);
  ctx.fillStyle = "#404040";
  ctx.fillText(text, x - 1 * s, y + 1 * s);

  // Soft dark drop shadow
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 1 * s;
  ctx.shadowBlur = 1 * s;

  // Main gradient face
  ctx.fillStyle = metalGrad(ctx, x, y, size);
  ctx.fillText(text, x, y);

  ctx.shadowColor = "transparent";
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowBlur = 0;
  ctx.restore();
}

// ── Main render ───────────────────────────────────────────────────────────────
function renderPoster(
  ctx: CanvasRenderingContext2D,
  scale: number,
  rotMat: Mat3,
  mx: number,
  my: number,
) {
  const s = scale;
  const w = W * s, h = H * s;
  const cx = SPHERE_CX * s, cy = SPHERE_CY * s;
  const r = SPHERE_R * s;
  const sphereScreenR = r * (PERSPECTIVE / (PERSPECTIVE - 1));

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);

  // ── Dot grid ──────────────────────────────────────────────────────────────
  const spacing = DOT_SPACING * s;
  const cols = Math.ceil(w / spacing) + 1;
  const rows = Math.ceil(h / spacing) + 1;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const bx = col * spacing, by = row * spacing;
      const dx = bx - cx, dy = by - cy;
      const dist = Math.sqrt(dx*dx + dy*dy);
      let op = GRID_OPACITY;
      if (dist < sphereScreenR) {
        const fadeZone = r * 0.3;
        if (dist < sphereScreenR - fadeZone) continue;
        op *= 1 - (sphereScreenR - dist) / fadeZone;
      }
      const yRatio = by / h;
      if (yRatio > 0.85) op *= 1 - (yRatio - 0.85) / 0.15;
      if (op < 0.005) continue;
      ctx.beginPath();
      ctx.arc(bx, by, 1.2 * s, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,200,200,${op})`;
      ctx.fill();
    }
  }

  // ── Glow ──────────────���───────────────────────────────────────────────────
  const glowR = sphereScreenR * 1.4;
  const glow = ctx.createRadialGradient(cx, cy, sphereScreenR * 0.1, cx, cy, glowR);
  glow.addColorStop(0, "rgba(210,225,235,0.16)");
  glow.addColorStop(0.45, "rgba(210,225,235,0.06)");
  glow.addColorStop(1, "rgba(210,225,235,0)");
  ctx.beginPath(); ctx.arc(cx, cy, glowR, 0, Math.PI*2);
  ctx.fillStyle = glow; ctx.fill();

  // ── Sphere ────────────────────────────────────────────────────────────────
  const cursorR = 140 * s;
  const smx = mx * s, smy = my * s;

  for (const pt of POINTS) {
    const [x1, y1, z1] = applyMat(rotMat, pt);
    const sc = PERSPECTIVE / (PERSPECTIVE + z1);
    const sx = cx + x1 * r * sc;
    const sy = cy + y1 * r * sc;
    const depth = Math.max(0, (z1 + 1) / 2);

    let op = 0.03 + depth * 0.97;
    let dotSize = 1 * s * (0.4 + depth * 0.9);

    const cdx = smx - sx, cdy = smy - sy;
    const cdist = Math.sqrt(cdx*cdx + cdy*cdy);
    if (cdist < cursorR && depth > 0.2) {
      const prox = 1 - cdist / cursorR;
      const dm = Math.min((depth - 0.2) / 0.5, 1);
      op += prox * dm * 0.55;
      dotSize += prox * s * 0.8;
    }

    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.1, dotSize), 0, Math.PI*2);
    ctx.fillStyle = `rgba(200,200,200,${Math.min(1, op)})`;
    ctx.fill();
  }

  // ── Text ──────────────────────────────────────────────────────────────────
  ctx.textAlign = "center";

  // "SILVERSPHERE.TAC" label
  ctx.font = `400 ${11 * s}px 'CommitMono', monospace`;
  ctx.letterSpacing = `${3 * s}px`;
  ctx.fillStyle = "#787878";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("SILVERSPHERE.TAC", W/2 * s, 68 * s);
  ctx.letterSpacing = "0px";

  // Top rule
  ctx.strokeStyle = "#1e1e1e";
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(140 * s, 82 * s); ctx.lineTo(1060 * s, 82 * s); ctx.stroke();

  // "BEYOND THE HYPE" — one line, smaller, just above subtitle
  drawExtrudedText(ctx, "BEYOND THE HYPE", W/2 * s, 820 * s, 68 * s, s);

  // "Practical AI in The Woodlands"
  ctx.save();
  ctx.font = `700 ${50 * s}px 'Space Grotesk', sans-serif`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = metalGrad(ctx, W/2 * s, 888 * s, 50 * s);
  ctx.fillText("Practical AI in The Woodlands", W/2 * s, 888 * s);
  ctx.restore();

  // "FREE 90-MINUTE SEMINAR" mono label
  ctx.font = `400 ${11 * s}px 'CommitMono', monospace`;
  ctx.letterSpacing = `${2.5 * s}px`;
  ctx.fillStyle = "#00f0ff";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("FREE 90-MINUTE SEMINAR", W/2 * s, 942 * s);
  ctx.letterSpacing = "0px";

  // ── Info box ──────────────────────────────────────────────────────────────
  const boxX = 80 * s, boxY = 988 * s;
  const boxW = (W - 160) * s, boxH = 600 * s;

  // Subtle fill
  ctx.fillStyle = "rgba(255,255,255,0.02)";
  ctx.fillRect(boxX, boxY, boxW, boxH);
  // Border
  ctx.strokeStyle = "#282828";
  ctx.lineWidth = 1 * s;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // Corner accents (HUD bracket style)
  const al = 22 * s; // accent length
  ctx.strokeStyle = "#3a3a3a";
  ctx.lineWidth = 1.5 * s;
  // TL
  ctx.beginPath(); ctx.moveTo(boxX, boxY + al); ctx.lineTo(boxX, boxY); ctx.lineTo(boxX + al, boxY); ctx.stroke();
  // TR
  ctx.beginPath(); ctx.moveTo(boxX + boxW - al, boxY); ctx.lineTo(boxX + boxW, boxY); ctx.lineTo(boxX + boxW, boxY + al); ctx.stroke();
  // BL
  ctx.beginPath(); ctx.moveTo(boxX, boxY + boxH - al); ctx.lineTo(boxX, boxY + boxH); ctx.lineTo(boxX + al, boxY + boxH); ctx.stroke();
  // BR
  ctx.beginPath(); ctx.moveTo(boxX + boxW - al, boxY + boxH); ctx.lineTo(boxX + boxW, boxY + boxH); ctx.lineTo(boxX + boxW, boxY + boxH - al); ctx.stroke();

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  const bCX = W/2 * s;

  // Date
  ctx.font = `900 ${40 * s}px 'Space Grotesk', sans-serif`;
  ctx.fillStyle = "#d0d0d0";
  ctx.fillText("Saturday, May 16th", bCX, 1072 * s);

  // Time
  ctx.font = `300 ${27 * s}px 'Space Grotesk', sans-serif`;
  ctx.fillStyle = "#999";
  ctx.fillText("10:00 AM – 11:30 AM", bCX, 1128 * s);

  // Inner rule
  ctx.strokeStyle = "#1e1e1e";
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo((80 + 40) * s, 1162 * s); ctx.lineTo((W - 120) * s, 1162 * s); ctx.stroke();

  // Venue
  ctx.font = `500 ${23 * s}px 'Space Grotesk', sans-serif`;
  ctx.fillStyle = "#888";
  ctx.fillText("Kevin Brady Community Center, Room #121", bCX, 1218 * s);
  ctx.font = `300 ${19 * s}px 'Space Grotesk', sans-serif`;
  ctx.fillStyle = "#5a5a5a";
  ctx.fillText("The Woodlands, TX", bCX, 1252 * s);

  // Inner rule
  ctx.strokeStyle = "#1e1e1e";
  ctx.beginPath(); ctx.moveTo((80 + 40) * s, 1288 * s); ctx.lineTo((W - 120) * s, 1288 * s); ctx.stroke();

  // Details
  ctx.font = `400 ${19 * s}px 'Space Grotesk', sans-serif`;
  ctx.fillStyle = "#6a6a6a";
  ctx.fillText("Free entry  ·  Free coffee & pastries  ·  90-minute seminar", bCX, 1348 * s);
  ctx.font = `300 ${17 * s}px 'Space Grotesk', sans-serif`;
  ctx.fillStyle = "#4a4a4a";
  ctx.fillText("All skill levels welcome — no technical experience required", bCX, 1392 * s);

  // Bottom of box at 1588

  // Footer
  ctx.font = `400 ${11 * s}px 'CommitMono', monospace`;
  ctx.letterSpacing = `${2.5 * s}px`;
  ctx.fillStyle = "#2a2a2a";
  ctx.fillText("SILVERSPHERE.TAC", W/2 * s, 1660 * s);
  ctx.letterSpacing = "0px";
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function PosterCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotMat = useRef<Mat3>(initialMatrix());
  const drag = useRef({ active: false, lastX: 0, lastY: 0 });
  const mouse = useRef({ x: -9999, y: -9999 });
  const animRef = useRef<number>(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderPoster(ctx, 1, rotMat.current, mouse.current.x, mouse.current.y);
    animRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    document.fonts.ready.then(() => {
      animRef.current = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  const onMouseDown = (e: React.MouseEvent) => {
    drag.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const onMouseMove = (e: React.MouseEvent) => {
    const rect = (e.target as HTMLCanvasElement).getBoundingClientRect();
    mouse.current = {
      x: (e.clientX - rect.left) * (W / rect.width),
      y: (e.clientY - rect.top) * (H / rect.height),
    };
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    // World-space rotation: always spins on screen axes regardless of current orientation
    // Negate dx so dragging right spins the right side forward (intuitive direction)
    const Ry = rotY(dx * 0.008);
    const Rx = rotX(-dy * 0.008);
    // Apply new rotation on the LEFT (world space, not object space)
    rotMat.current = matMul(Rx, matMul(Ry, rotMat.current));
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
  };

  const onMouseUp = () => { drag.current.active = false; };
  const onMouseLeave = () => { drag.current.active = false; mouse.current = { x: -9999, y: -9999 }; };

  const download = useCallback(async () => {
    const scale = 3;
    const offscreen = document.createElement("canvas");
    offscreen.width = W * scale;
    offscreen.height = H * scale;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;
    await document.fonts.ready;
    renderPoster(ctx, scale, rotMat.current, -9999, -9999);
    const link = document.createElement("a");
    link.download = "silversphere-poster-3x.png";
    link.href = offscreen.toDataURL("image/png");
    link.click();
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col items-center justify-start py-10 gap-5">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        style={{ width: W / 2, height: H / 2, cursor: "grab" }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
      />
      <div className="flex items-center gap-4">
        <p className="font-mono text-[11px] tracking-widest text-[#333] uppercase">
          Drag to rotate sphere
        </p>
        <span className="text-[#222]">·</span>
        <button
          onClick={download}
          className="font-mono text-[11px] tracking-widest uppercase text-[#8a8a8a] hover:text-white border border-[#222] hover:border-[#8a8a8a] px-4 py-2 transition-colors"
        >
          Export 3× PNG
        </button>
      </div>
    </div>
  );
}
