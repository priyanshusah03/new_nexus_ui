import { useEffect, useRef, useState, type FormEvent } from "react";
import { USER } from "@/demo/data";
import { demo, type Page } from "@/demo/store";
import "./Auth.css";

const BLOCKED_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "icloud.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
];

const ROLES = [
  {
    label: "Scale-up company",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
        <path d="M9 22v-4h6v4" />
        <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
      </svg>
    ),
  },
  {
    label: "Enterprise partner",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
        <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
        <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
        <path d="M10 6h4M10 10h4M10 14h4M10 18h4" />
      </svg>
    ),
  },
  {
    label: "Executive advisor",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

function isWorkEmailValid(email: string): { ok: true } | { ok: false; reason: string } {
  const trimmed = email.trim().toLowerCase();
  const basicEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!basicEmailRegex.test(trimmed)) {
    return { ok: false, reason: "Please enter a valid work email address." };
  }
  const domain = trimmed.split("@")[1] ?? "";
  if (BLOCKED_DOMAINS.includes(domain)) {
    return {
      ok: false,
      reason: "Personal emails like Gmail, Yahoo, or Hotmail aren't accepted. Use your work email.",
    };
  }
  return { ok: true };
}

function nameFromEmail(email: string): string {
  return (
    email
      .split("@")[0]!
      .split(/[._-]/)
      .filter(Boolean)
      .map((p) => p[0]!.toUpperCase() + p.slice(1))
      .join(" ") || "Member"
  );
}

export default function Auth({ onDone }: { onDone: (p: Page) => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [tab, setTab] = useState<"signin" | "register">("signin");
  const [roleIdx, setRoleIdx] = useState(0);
  const [passwordMode, setPasswordMode] = useState(false);
  const [codeStep, setCodeStep] = useState(false);
  const [busy, setBusy] = useState(false);

  // Sign in state
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [code, setCode] = useState("");
  const [signInError, setSignInError] = useState("");
  const [signInInvalidField, setSignInInvalidField] = useState<"email" | "password" | "code" | null>(null);

  // Register state
  const [regFullName, setRegFullName] = useState("");
  const [regWorkEmail, setRegWorkEmail] = useState("");
  const [regCompany, setRegCompany] = useState("");
  const [regWebsite, setRegWebsite] = useState("");
  const [regRole, setRegRole] = useState("");
  const [regConsent, setRegConsent] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [regInvalidField, setRegInvalidField] = useState<"fullName" | "workEmail" | "company" | "role" | null>(null);

  // Toast state
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (message: string) => {
    setToastMsg(message);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // 60fps HTML5 Canvas — Pantone Aquasmix Silk Waves + 3D Holographic Sphere
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const orbitRings = [
      { rx: 1.24, ry: 0.44, tiltX: 0.42, tiltY: -0.46, tiltZ: -0.46, count: 130, speed: 0.15, size: 2.0, alpha: 0.9 },
      { rx: 1.15, ry: 0.54, tiltX: -0.34, tiltY: 0.36, tiltZ: 0.38, count: 110, speed: -0.12, size: 1.7, alpha: 0.76 },
      { rx: 1.32, ry: 0.36, tiltX: 0.54, tiltY: -0.24, tiltZ: -0.6, count: 100, speed: 0.1, size: 1.5, alpha: 0.64 },
      { rx: 1.06, ry: 0.48, tiltX: -0.46, tiltY: -0.3, tiltZ: 0.5, count: 92, speed: -0.16, size: 1.8, alpha: 0.84 },
    ];

    const ambientDust = Array.from({ length: 36 }, (_, i) => ({
      angle: (i / 36) * Math.PI * 2,
      dist: 0.72 + (i % 6) * 0.11,
      speed: 0.035 + (i % 5) * 0.012,
      radius: 1.1 + (i % 3) * 0.75,
      phase: i * 0.8,
    }));

    function resize() {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    resize();

    function rotate3D(x: number, y: number, z: number, rx: number, ry: number, rz: number) {
      const y1 = y * Math.cos(rx) - z * Math.sin(rx);
      const z1 = y * Math.sin(rx) + z * Math.cos(rx);
      const x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
      const z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
      const x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
      const y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
      return { x: x3, y: y3, z: z2 };
    }

    function drawSilkWaves(t: number) {
      if (!ctx) return;
      ctx.save();
      const layers = [
        { yBase: height * 0.58, amp: 52, freq: 0.0023, speed: 0.42, alpha: 0.36 },
        { yBase: height * 0.67, amp: 66, freq: 0.0018, speed: -0.32, alpha: 0.28 },
        { yBase: height * 0.49, amp: 40, freq: 0.0029, speed: 0.5, alpha: 0.22 },
      ];

      layers.forEach((layer, idx) => {
        const grad = ctx.createLinearGradient(0, layer.yBase - 120, width, height);
        grad.addColorStop(0, `rgba(255, 255, 255, ${layer.alpha * 0.92})`);
        grad.addColorStop(0.48, `rgba(114, 221, 213, ${layer.alpha})`);
        grad.addColorStop(1, `rgba(169, 239, 233, ${layer.alpha * 0.46})`);

        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + 32; x += 32) {
          const y =
            layer.yBase +
            Math.sin(x * layer.freq + t * layer.speed + idx) * layer.amp +
            Math.cos(x * layer.freq * 0.6 - t * layer.speed * 0.8) * (layer.amp * 0.45);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      });
      ctx.restore();
    }

    function drawSweepingArcs(cx: number, cy: number, R: number, t: number) {
      if (!ctx) return;
      ctx.save();
      const wave = Math.sin(t * 0.68) * 10;

      const grad = ctx.createLinearGradient(cx - R * 1.4, cy + R * 0.95, cx + R * 1.4, cy - R * 1.0);
      grad.addColorStop(0, "rgba(76, 201, 192, 0)");
      grad.addColorStop(0.35, "rgba(114, 221, 213, 0.48)");
      grad.addColorStop(0.58, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.78, "rgba(76, 201, 192, 0.54)");
      grad.addColorStop(1, "rgba(76, 201, 192, 0)");

      ctx.beginPath();
      ctx.moveTo(cx - R * 1.42, cy + R * 0.88 + wave);
      ctx.bezierCurveTo(
        cx - R * 0.35,
        cy + R * 1.18 - wave,
        cx + R * 0.65,
        cy + R * 0.72 + wave,
        cx + R * 1.48,
        cy - R * 0.82,
      );
      ctx.strokeStyle = grad;
      ctx.lineWidth = 4.2;
      ctx.shadowColor = "rgba(76, 201, 192, 0.52)";
      ctx.shadowBlur = 16;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - R * 1.24, cy + R * 1.05 - wave * 0.7);
      ctx.bezierCurveTo(
        cx - R * 0.12,
        cy + R * 1.24 + wave * 0.55,
        cx + R * 0.8,
        cy + R * 0.6 - wave * 0.45,
        cx + R * 1.54,
        cy - R * 0.55,
      );
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.0;
      ctx.globalAlpha = 0.74;
      ctx.stroke();
      ctx.restore();
    }

    function drawOrbitParticles(cx: number, cy: number, R: number, t: number, frontPass: boolean) {
      if (!ctx) return;
      orbitRings.forEach((ring, rIdx) => {
        const basePhase = t * ring.speed + rIdx * 1.1;
        for (let i = 0; i < ring.count; i++) {
          const theta = (i / ring.count) * Math.PI * 2 + basePhase;
          const trail = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(theta * 2 - t * 1.15 + rIdx));
          const px = Math.cos(theta) * R * ring.rx;
          const py = Math.sin(theta) * R * ring.ry;
          const pz = Math.sin(theta) * R * 0.42;

          const p = rotate3D(
            px,
            py,
            pz,
            ring.tiltX + Math.sin(t * 0.34) * 0.04,
            ring.tiltY + Math.cos(t * 0.28) * 0.04,
            ring.tiltZ,
          );

          const isFront = p.z >= 0;
          if (isFront !== frontPass) continue;

          const depthScale = 0.76 + 0.34 * ((p.z + R) / (2 * R));
          const dotRadius = ring.size * depthScale;
          const alpha = ring.alpha * trail * (isFront ? 1 : 0.46);

          ctx.beginPath();
          ctx.arc(cx + p.x, cy + p.y, dotRadius, 0, Math.PI * 2);
          if (trail > 0.84 && isFront) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.shadowColor = "rgba(76, 201, 192, 0.75)";
            ctx.shadowBlur = 7;
          } else {
            ctx.fillStyle = `rgba(36, 169, 159, ${alpha * 0.78})`;
            ctx.shadowBlur = 0;
          }
          ctx.fill();
        }
      });
      ctx.shadowBlur = 0;
    }

    function drawFacetedPrismCore(cx: number, cy: number, R: number, t: number) {
      if (!ctx) return;
      ctx.save();
      const floatY = Math.sin(t * 1.1) * 6.5;
      const tilt = -0.24 + Math.sin(t * 0.72) * 0.045;
      ctx.translate(cx, cy + floatY);
      ctx.rotate(tilt);

      const w = R * 0.88;
      const h = R * 0.65;
      const r = R * 0.14;
      const apexX = -w * 0.03 + Math.sin(t * 0.85) * 3;
      const apexY = h * 0.03 + Math.cos(t * 0.85) * 2.5;

      function prismPath() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.moveTo(-w / 2 + r, -h / 2);
        ctx.lineTo(w / 2 - r, -h / 2);
        ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
        ctx.lineTo(w / 2, h / 2 - r);
        ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
        ctx.lineTo(-w / 2 + r, h / 2);
        ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
        ctx.lineTo(-w / 2, -h / 2 + r);
        ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
        ctx.closePath();
      }

      ctx.save();
      prismPath();
      ctx.shadowColor = "rgba(76, 201, 192, 0.28)";
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = "rgba(76, 201, 192, 0.20)";
      ctx.fill();
      ctx.restore();

      ctx.save();
      prismPath();
      ctx.clip();

      /* Top Facet */
      const gTop = ctx.createLinearGradient(-w * 0.3, -h * 0.5, apexX, apexY);
      gTop.addColorStop(0, "#F7FEFE");
      gTop.addColorStop(0.55, "#B3F3EE");
      gTop.addColorStop(1, "#72DDD5");
      ctx.beginPath();
      ctx.moveTo(-w * 0.6, -h * 0.6);
      ctx.lineTo(w * 0.6, -h * 0.6);
      ctx.lineTo(apexX, apexY);
      ctx.closePath();
      ctx.fillStyle = gTop;
      ctx.fill();

      /* Left Facet */
      const gLeft = ctx.createLinearGradient(-w * 0.55, -h * 0.2, apexX, apexY);
      gLeft.addColorStop(0, "#ECFCFB");
      gLeft.addColorStop(0.6, "#88E6DF");
      gLeft.addColorStop(1, "#4CC9C0");
      ctx.beginPath();
      ctx.moveTo(-w * 0.6, -h * 0.6);
      ctx.lineTo(apexX, apexY);
      ctx.lineTo(-w * 0.6, h * 0.6);
      ctx.closePath();
      ctx.fillStyle = gLeft;
      ctx.fill();

      /* Right Facet */
      const gRight = ctx.createLinearGradient(apexX, apexY, w * 0.55, h * 0.2);
      gRight.addColorStop(0, "#5AD2C9");
      gRight.addColorStop(0.55, "#34B7AD");
      gRight.addColorStop(1, "#24A99F");
      ctx.beginPath();
      ctx.moveTo(w * 0.6, -h * 0.6);
      ctx.lineTo(w * 0.6, h * 0.6);
      ctx.lineTo(apexX, apexY);
      ctx.closePath();
      ctx.fillStyle = gRight;
      ctx.fill();

      /* Bottom Facet */
      const gBot = ctx.createLinearGradient(apexX, apexY, 0, h * 0.55);
      gBot.addColorStop(0, "#3DBFB5");
      gBot.addColorStop(0.65, "#24A99F");
      gBot.addColorStop(0.92, "#4CC9C0");
      gBot.addColorStop(1, "#A9EFE9");
      ctx.beginPath();
      ctx.moveTo(-w * 0.6, h * 0.6);
      ctx.lineTo(apexX, apexY);
      ctx.lineTo(w * 0.6, h * 0.6);
      ctx.closePath();
      ctx.fillStyle = gBot;
      ctx.fill();

      /* Specular Crease Lines */
      const crease = ctx.createLinearGradient(-w * 0.45, -h * 0.45, w * 0.45, h * 0.45);
      crease.addColorStop(0, "rgba(255, 255, 255, 0.94)");
      crease.addColorStop(0.5, "rgba(235, 253, 251, 0.86)");
      crease.addColorStop(1, "rgba(114, 221, 213, 0.40)");
      ctx.strokeStyle = crease;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-w * 0.52, -h * 0.52);
      ctx.lineTo(apexX, apexY);
      ctx.lineTo(w * 0.52, -h * 0.52);
      ctx.moveTo(-w * 0.52, h * 0.52);
      ctx.lineTo(apexX, apexY);
      ctx.lineTo(w * 0.52, h * 0.52);
      ctx.stroke();

      const apexGlow = ctx.createRadialGradient(apexX, apexY, 0, apexX, apexY, 26);
      apexGlow.addColorStop(0, "rgba(255, 255, 255, 0.96)");
      apexGlow.addColorStop(0.35, "rgba(169, 239, 233, 0.56)");
      apexGlow.addColorStop(1, "rgba(76, 201, 192, 0)");
      ctx.fillStyle = apexGlow;
      ctx.beginPath();
      ctx.arc(apexX, apexY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      prismPath();
      const rim = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      rim.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      rim.addColorStop(0.45, "rgba(169, 239, 233, 0.72)");
      rim.addColorStop(0.8, "rgba(76, 201, 192, 0.44)");
      rim.addColorStop(1, "rgba(255, 255, 255, 0.92)");
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.restore();
    }

    function drawGlassSphere(cx: number, cy: number, R: number, t: number) {
      if (!ctx) return;
      ctx.save();
      const bodyGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.32, R * 0.08, cx, cy, R);
      bodyGrad.addColorStop(0, "rgba(255, 255, 255, 0.62)");
      bodyGrad.addColorStop(0.46, "rgba(235, 249, 248, 0.25)");
      bodyGrad.addColorStop(0.82, "rgba(114, 221, 213, 0.16)");
      bodyGrad.addColorStop(1, "rgba(255, 255, 255, 0.68)");

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.96, 0, Math.PI * 2);
      ctx.clip();

      const domeGrad = ctx.createLinearGradient(cx - R * 0.6, cy - R * 0.95, cx + R * 0.2, cy - R * 0.05);
      domeGrad.addColorStop(0, "rgba(255, 255, 255, 0.76)");
      domeGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.22)");
      domeGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.beginPath();
      ctx.ellipse(cx - R * 0.12, cy - R * 0.48, R * 0.76, R * 0.42, -0.22, 0, Math.PI * 2);
      ctx.fillStyle = domeGrad;
      ctx.fill();

      const botCaustic = ctx.createRadialGradient(
        cx + R * 0.24,
        cy + R * 0.54,
        R * 0.05,
        cx + R * 0.15,
        cy + R * 0.45,
        R * 0.68,
      );
      botCaustic.addColorStop(0, "rgba(255, 255, 255, 0.60)");
      botCaustic.addColorStop(0.55, "rgba(114, 221, 213, 0.18)");
      botCaustic.addColorStop(1, "rgba(76, 201, 192, 0)");
      ctx.fillStyle = botCaustic;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      const rimGrad = ctx.createLinearGradient(cx - R * 0.75, cy - R * 0.75, cx + R * 0.75, cy + R * 0.75);
      rimGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      rimGrad.addColorStop(0.32, "rgba(169, 239, 233, 0.74)");
      rimGrad.addColorStop(0.68, "rgba(76, 201, 192, 0.36)");
      rimGrad.addColorStop(1, "rgba(255, 255, 255, 0.90)");

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      /* Top-Left Specular Rim Highlight */
      ctx.beginPath();
      ctx.arc(cx, cy, R - 2.5, -Math.PI * 0.74, -Math.PI * 0.24);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      ctx.lineWidth = 3.0;
      ctx.lineCap = "round";
      ctx.stroke();

      const flareX = cx - R * 0.96;
      const flareY = cy + R * 0.14 + Math.sin(t * 1.35) * 5;
      const flareGrad = ctx.createRadialGradient(flareX, flareY, 0, flareX, flareY, 18);
      flareGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      flareGrad.addColorStop(0.4, "rgba(169, 239, 233, 0.56)");
      flareGrad.addColorStop(1, "rgba(76, 201, 192, 0)");
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(flareX, flareY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function animate(now: number) {
      if (!ctx) return;
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      const isMobile = width <= 900;
      const R = isMobile ? Math.min(width * 0.4, 195) : Math.min(height * 0.36, width * 0.23, 255);
      const cx = isMobile ? width * 0.72 : width - R * 0.92;
      const cy = height * 0.5 + Math.sin(t * 0.8) * 6;

      drawSilkWaves(t);

      ambientDust.forEach((d) => {
        const a = d.angle + t * d.speed;
        const sx = cx + Math.cos(a) * R * d.dist * 1.25;
        const sy = cy + Math.sin(a) * R * d.dist;
        const pulse = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.0 + d.phase));
        ctx.beginPath();
        ctx.arc(sx, sy, d.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${pulse * 0.9})`;
        ctx.fill();
      });

      drawSweepingArcs(cx, cy, R, t);
      drawOrbitParticles(cx, cy, R, t, false);
      drawFacetedPrismCore(cx, cy, R, t);
      drawGlassSphere(cx, cy, R, t);
      drawOrbitParticles(cx, cy, R, t, true);

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const switchTab = (next: "signin" | "register") => {
    setTab(next);
    setCodeStep(false);
    setSignInError("");
    setRegisterError("");
    setSignInInvalidField(null);
    setRegInvalidField(null);
  };

  const handleCycleRole = () => {
    const nextIdx = (roleIdx + 1) % ROLES.length;
    setRoleIdx(nextIdx);
    showToast("Role switched to " + ROLES[nextIdx]!.label);
  };

  const handleGoogleSignIn = () => {
    if (busy) return;
    setBusy(true);
    showToast("Continuing with Google as " + ROLES[roleIdx]!.label + "...");
    window.setTimeout(() => {
      setBusy(false);
      demo.signIn(USER.name, USER.email, false);
      onDone("select-company");
    }, 550);
  };

  const handleGuestSignIn = () => {
    if (busy) return;
    showToast("Launching Guest Workspace with sample data...");
    demo.signIn("Guest", "guest@demo.local", true);
    onDone("welcome");
  };

  const handleSignInSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSignInInvalidField(null);

    const check = isWorkEmailValid(signInEmail);
    if (!check.ok) {
      setSignInInvalidField("email");
      setSignInError(check.reason);
      return;
    }

    if (passwordMode && signInPassword.trim().length < 6) {
      setSignInInvalidField("password");
      setSignInError("Please enter your password (at least 6 characters).");
      return;
    }

    setSignInError("");
    const normalizedEmail = signInEmail.trim().toLowerCase();

    if (passwordMode) {
      setBusy(true);
      showToast("Signed in to TVB Nexus Scale as " + signInEmail.trim());
      window.setTimeout(() => {
        setBusy(false);
        demo.signIn(nameFromEmail(normalizedEmail), normalizedEmail, false);
        onDone("select-company");
      }, 550);
    } else {
      setBusy(true);
      showToast("One-time login code sent to " + signInEmail.trim());
      window.setTimeout(() => {
        setBusy(false);
        setCode("");
        setCodeStep(true);
      }, 450);
    }
  };

  const handleVerifyCode = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setSignInInvalidField("code");
      setSignInError("Enter the 6-digit code.");
      return;
    }
    setSignInError("");
    setSignInInvalidField(null);
    setBusy(true);
    const normalizedEmail = signInEmail.trim().toLowerCase();
    window.setTimeout(() => {
      setBusy(false);
      demo.signIn(nameFromEmail(normalizedEmail), normalizedEmail, false);
      onDone("select-company");
    }, 450);
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setRegInvalidField(null);

    if (!regFullName.trim()) {
      setRegInvalidField("fullName");
      setRegisterError("Please enter your full name.");
      return;
    }

    const emailCheck = isWorkEmailValid(regWorkEmail);
    if (!emailCheck.ok) {
      setRegInvalidField("workEmail");
      setRegisterError(emailCheck.reason);
      return;
    }

    if (!regCompany.trim()) {
      setRegInvalidField("company");
      setRegisterError("Please enter your company name.");
      return;
    }

    if (!regRole.trim()) {
      setRegInvalidField("role");
      setRegisterError("Please enter your role (e.g., Founder, CEO).");
      return;
    }

    if (!regConsent) {
      setRegisterError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    setRegisterError("");
    setBusy(true);
    showToast(
      "Welcome, " + regFullName.trim() + "! Registration submitted for " + regCompany.trim() + ".",
    );
    window.setTimeout(() => {
      setBusy(false);
      demo.signIn(regFullName.trim(), regWorkEmail.trim().toLowerCase(), false);
      onDone("select-company");
    }, 600);
  };

  const currentRole = ROLES[roleIdx]!;

  return (
    <div className="tvb-auth-root">
      {/* Full-Viewport 60fps Pantone Aquasmix + Aqueous Canvas Stage */}
      <div className="holo-stage" aria-hidden="true">
        <div className="holo-ambient-glow" />
        <canvas id="holoCanvas" ref={canvasRef} />
      </div>

      {/* Symmetrical Center-Balanced Split Layout */}
      <main className="onboarding-shell">
        {/* LEFT COLUMN: Floating Frameless Liquid-Glass Auth Controls */}
        <section className="auth-column" aria-label="Authentication">
          {/* Segmented Pill Switcher */}
          <div className="mode-switcher" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              className={`mode-tab${tab === "signin" ? " active" : ""}`}
              id="tabSignIn"
              role="tab"
              aria-selected={tab === "signin"}
              aria-controls="panelSignIn"
              onClick={() => switchTab("signin")}
            >
              Sign in
            </button>
            <button
              type="button"
              className={`mode-tab${tab === "register" ? " active" : ""}`}
              id="tabRegister"
              role="tab"
              aria-selected={tab === "register"}
              aria-controls="panelRegister"
              onClick={() => switchTab("register")}
            >
              Register
            </button>
          </div>

          {/* Role Strip */}
          <div className="role-strip">
            <div className="role-strip-left">
              <span className="role-icon-box" id="roleIconBox" aria-hidden="true">
                {currentRole.icon}
              </span>
              <span>
                Joining as <strong id="roleLabel">{currentRole.label}</strong>
              </span>
            </div>
            <button
              type="button"
              className="change-role-btn"
              id="changeRoleBtn"
              onClick={handleCycleRole}
            >
              Change
            </button>
          </div>

          {/* SIGN IN VIEW */}
          <div
            className={`auth-panel${tab === "signin" ? " active" : ""}`}
            id="panelSignIn"
            role="tabpanel"
            aria-labelledby="tabSignIn"
          >
            {!codeStep ? (
              <>
                <p className="eyebrow">Existing participants</p>
                <h1 className="auth-heading">Sign in</h1>
                <p className="auth-subtitle">Welcome back to Nexus Scale</p>

                <button
                  type="button"
                  className="glass-btn"
                  id="googleSignInBtn"
                  onClick={handleGoogleSignIn}
                  disabled={busy}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.29A7.18 7.18 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="divider-row">or</div>

                <form id="signInForm" onSubmit={handleSignInSubmit} noValidate>
                  <div
                    className={`inline-error${signInError ? " visible" : ""}`}
                    id="signInError"
                    role="alert"
                  >
                    {signInError}
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="signInEmail">
                      Work email
                    </label>
                    <span className="field-helper">Personal emails like Gmail aren&apos;t accepted</span>
                    <input
                      id="signInEmail"
                      className={`glass-input${signInInvalidField === "email" ? " is-invalid" : ""}`}
                      type="email"
                      placeholder="jordan@company.com"
                      autoComplete="email"
                      value={signInEmail}
                      onChange={(e) => setSignInEmail(e.target.value)}
                      required
                    />
                  </div>

                  {/* Inline Password Input (toggled by "Sign in with password") */}
                  <div className={`password-drawer${passwordMode ? " open" : ""}`} id="passwordDrawer">
                    <div className="field-group">
                      <label className="field-label" htmlFor="signInPassword">
                        Password
                      </label>
                      <input
                        id="signInPassword"
                        className={`glass-input${signInInvalidField === "password" ? " is-invalid" : ""}`}
                        type="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <button type="submit" className="primary-aqua-btn" id="signInPrimaryBtn" disabled={busy}>
                    <span id="signInPrimaryText">
                      {busy
                        ? passwordMode
                          ? "Signing in..."
                          : "Sending..."
                        : passwordMode
                          ? "Sign in"
                          : "Email me a code"}
                    </span>
                    <span aria-hidden="true">&rarr;</span>
                  </button>

                  <button
                    type="button"
                    className="secondary-glass-btn"
                    id="togglePasswordBtn"
                    onClick={() => {
                      setPasswordMode((prev) => !prev);
                      setSignInError("");
                      setSignInInvalidField(null);
                    }}
                  >
                    {passwordMode ? "Email me a code instead" : "Sign in with password"}
                  </button>
                </form>

                <div className="guest-container">
                  <button type="button" className="guest-btn" id="guestBtn" onClick={handleGuestSignIn}>
                    Continue as guest &rarr;
                  </button>
                  <p className="guest-caption">Explore with sample data. Nothing leaves this browser.</p>
                </div>
              </>
            ) : (
              <form onSubmit={handleVerifyCode} noValidate>
                <button
                  type="button"
                  className="back-link-btn"
                  onClick={() => {
                    setCodeStep(false);
                    setSignInError("");
                    setSignInInvalidField(null);
                  }}
                >
                  &larr; Back
                </button>
                <p className="eyebrow">One-time verification</p>
                <h1 className="auth-heading">Check your email</h1>
                <p className="auth-subtitle">
                  Enter the 6-digit code sent to <strong>{signInEmail}</strong>
                </p>

                <div
                  className={`inline-error${signInError ? " visible" : ""}`}
                  role="alert"
                >
                  {signInError}
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="signInCode">
                    6-digit code
                  </label>
                  <span className="field-helper">Demo mode: any 6 digits work. No email is sent.</span>
                  <input
                    id="signInCode"
                    className={`glass-input code-input${signInInvalidField === "code" ? " is-invalid" : ""}`}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••••"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    autoFocus
                  />
                </div>

                <button type="submit" className="primary-aqua-btn" disabled={busy}>
                  <span>{busy ? "Verifying..." : "Verify and continue"}</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>

                <button
                  type="button"
                  className="secondary-glass-btn"
                  onClick={() => {
                    setCode("");
                    setSignInError("");
                    showToast("New login code sent to " + signInEmail.trim());
                  }}
                >
                  Resend code
                </button>
              </form>
            )}
          </div>

          {/* REGISTER VIEW */}
          <div
            className={`auth-panel${tab === "register" ? " active" : ""}`}
            id="panelRegister"
            role="tabpanel"
            aria-labelledby="tabRegister"
          >
            <p className="eyebrow">First time here?</p>
            <h1 className="auth-heading">Register</h1>
            <p className="auth-subtitle">Create your TVB Nexus Scale profile</p>

            <form id="registerForm" onSubmit={handleRegisterSubmit} noValidate>
              <div
                className={`inline-error${registerError ? " visible" : ""}`}
                id="registerError"
                role="alert"
              >
                {registerError}
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="regFullName">
                  Full name
                </label>
                <input
                  id="regFullName"
                  className={`glass-input${regInvalidField === "fullName" ? " is-invalid" : ""}`}
                  type="text"
                  placeholder="Jordan Rivera"
                  autoComplete="name"
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="regWorkEmail">
                  Work email
                </label>
                <input
                  id="regWorkEmail"
                  className={`glass-input${regInvalidField === "workEmail" ? " is-invalid" : ""}`}
                  type="email"
                  placeholder="jordan@company.com"
                  autoComplete="email"
                  value={regWorkEmail}
                  onChange={(e) => setRegWorkEmail(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="regCompany">
                  Company
                </label>
                <input
                  id="regCompany"
                  className={`glass-input${regInvalidField === "company" ? " is-invalid" : ""}`}
                  type="text"
                  placeholder="Company name"
                  autoComplete="organization"
                  value={regCompany}
                  onChange={(e) => setRegCompany(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <div className="field-header">
                  <label className="field-label" htmlFor="regWebsite">
                    Website link
                  </label>
                  <span className="field-optional">Optional</span>
                </div>
                <input
                  id="regWebsite"
                  className="glass-input"
                  type="url"
                  placeholder="yourcompany.com"
                  autoComplete="url"
                  value={regWebsite}
                  onChange={(e) => setRegWebsite(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="regRole">
                  Role
                </label>
                <input
                  id="regRole"
                  className={`glass-input${regInvalidField === "role" ? " is-invalid" : ""}`}
                  type="text"
                  placeholder="Founder, CEO..."
                  autoComplete="organization-title"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                  required
                />
              </div>

              <label className="consent-label" htmlFor="regConsent">
                <input
                  id="regConsent"
                  type="checkbox"
                  className="consent-input"
                  checked={regConsent}
                  onChange={(e) => setRegConsent(e.target.checked)}
                  required
                />
                <span>
                  I agree to the{" "}
                  <a
                    href="#terms"
                    className="consent-link"
                    onClick={(e) => {
                      e.preventDefault();
                      showToast("Terms of Service preview opened.");
                    }}
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="#privacy"
                    className="consent-link"
                    onClick={(e) => {
                      e.preventDefault();
                      showToast("Privacy Policy preview opened.");
                    }}
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              <button type="submit" className="primary-aqua-btn" disabled={busy}>
                <span>{busy ? "Submitting..." : "Register"}</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            </form>
          </div>
        </section>

        {/* RIGHT COLUMN: Left-Aligned Brand & Value Showcase (Cardless Feature Rows) */}
        <section className="brand-column" aria-label="TVB Nexus Scale overview">
          <div className="brand-lockup">
            <span className="brand-tvb">TVB</span>
            <span className="brand-nexus">NEXUS SCALE</span>
          </div>

          <p className="kicker">THE VENTURE BUILD &middot; GROW BEYOND CAPITAL.</p>

          <h2 className="editorial-headline">
            Grow through TVB&apos;s
            <br />
            <em>partner network</em>
          </h2>

          <p className="showcase-desc">
            TVB commercializes and scales innovation — connecting your company to enterprise, channels, expertise and capital. Register, explore the platform, then book a call to finish setting up your agreement.
          </p>

          <div className="feature-list">
            <div className="feature-row">
              <span className="feature-badge" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                  <polyline points="16 7 22 7 22 13" />
                </svg>
              </span>
              <span>Direct &amp; indirect deal flow from TVB&apos;s network</span>
            </div>

            <div className="feature-row">
              <span className="feature-badge" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </span>
              <span>RFPs, grants and partner perks</span>
            </div>

            <div className="feature-row">
              <span className="feature-badge" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
              </span>
              <span>Curated knowledge &amp; document store</span>
            </div>

            <div className="feature-row">
              <span className="feature-badge" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
                </svg>
              </span>
              <span>On-demand fractional services</span>
            </div>
          </div>

          <div className="stage-pill" aria-label="Growth stages">
            <span>Build</span>
            <span className="stage-dot">&middot;</span>
            <span>Connect</span>
            <span className="stage-dot">&middot;</span>
            <span>Access</span>
            <span className="stage-dot">&middot;</span>
            <span>Scale</span>
          </div>
        </section>
      </main>

      {/* Confirmation Toast */}
      <div className={`toast${toastVisible ? " show" : ""}`} id="toast" role="status" aria-live="polite">
        <span className="toast-dot" aria-hidden="true" />
        <span id="toastText">{toastMsg}</span>
      </div>
    </div>
  );
}
