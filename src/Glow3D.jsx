import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PRODUCTS as P } from "./assets.js";
import { BRAND } from "./brand.js";
// xz clearance (radius) each product needs so beads never intersect it: wash, serum, scrub
const CLR = [1.15, 1.2, 1.8];
const STAGES = [
  [0, "Dull"],
  [25, "Awake"],
  [50, "Fresh"],
  [75, "Dewy"],
  [92, "Radiant"],
];
function label(sub, ac) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const x = c.getContext("2d");
  x.fillStyle = "#fffaf7";
  x.fillRect(0, 0, 1024, 512);
  x.textAlign = "center";
  x.fillStyle = "#1A1414";
  x.font = 'italic 130px "Instrument Serif",Georgia,serif';
  x.fillText(BRAND, 512, 235);
  x.font = '500 38px "Inter Tight",Arial,sans-serif';
  x.fillStyle = ac;
  x.fillText(sub, 512, 310);
  x.fillStyle = "#1A1414";
  for (let i = 0; i < 46; i++)
    x.fillRect(330 + i * 8, 385, ((i * 7) % 4) + 2, 64);
  return new THREE.CanvasTexture(c);
}

/* ---------- premium micro-bead helpers ---------- */
const sm = (x) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
};
// keeps a bead fully inside the view: identity near the centre, eases to the edge, never crosses it
const soft = (v, lim) => {
  lim = Math.max(0.2, lim);
  const t = lim * 0.72,
    a = Math.abs(v);
  return a < t
    ? v
    : Math.sign(v) * (t + (lim - t) * Math.tanh((a - t) / (lim - t)));
};
// tangent-space normal map: fine pores scattered evenly over the sphere + faint skin grain
function poreNormalMap() {
  const W = 512,
    H = 256,
    h = new Float32Array(W * H);
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 1000; n++) {
    const th = Math.acos(1 - 2 * rnd()),
      cy = Math.round((th / Math.PI) * H),
      cx = Math.round(rnd() * W),
      sg = 1.2 + rnd() * 1.4,
      dp = 0.5 + rnd() * 0.5,
      sx = sg / Math.max(0.3, Math.sin(th)),
      R = Math.ceil(sx * 3),
      Ry = Math.ceil(sg * 3);
    for (let dy = -Ry; dy <= Ry; dy++) {
      const y = cy + dy;
      if (y < 0 || y >= H) continue;
      for (let dx = -R; dx <= R; dx++) {
        const x = (cx + dx + W) % W,
          q = (dx * dx) / (sx * sx) + (dy * dy) / (sg * sg);
        h[y * W + x] -= dp * Math.exp(-q / 2);
      }
    }
  }
  for (let i = 0; i < h.length; i++)
    h[i] = Math.max(-1, h[i] + (rnd() - 0.5) * 0.03);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d"),
    im = g.createImageData(W, H),
    k = 1.6;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const l = h[y * W + ((x + W - 1) % W)],
        r = h[y * W + ((x + 1) % W)],
        u = h[Math.max(0, y - 1) * W + x],
        d = h[Math.min(H - 1, y + 1) * W + x];
      let nx = -(r - l) * k,
        ny = (d - u) * k,
        nz = 1;
      const m = Math.hypot(nx, ny, nz);
      nx /= m;
      ny /= m;
      nz /= m;
      const o = (y * W + x) * 4;
      im.data[o] = (nx * 0.5 + 0.5) * 255;
      im.data[o + 1] = (ny * 0.5 + 0.5) * 255;
      im.data[o + 2] = (nz * 0.5 + 0.5) * 255;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
// small studio for the beads only: warm dome, big softbox, golden rim strip, low fill
function beadEnv(R) {
  try {
    const sc = new THREE.Scene(),
      dg = new THREE.SphereGeometry(40, 48, 24),
      pos = dg.attributes.position,
      cols = new Float32Array(pos.count * 3),
      top = new THREE.Color(1.15, 1.1, 1.02),
      mid = new THREE.Color(0.95, 0.78, 0.68),
      bot = new THREE.Color(0.42, 0.3, 0.25),
      c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 40;
      if (y > 0) c.copy(mid).lerp(top, Math.pow(y, 0.7));
      else c.copy(mid).lerp(bot, Math.pow(-y, 0.8));
      cols.set([c.r, c.g, c.b], i * 3);
    }
    dg.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    sc.add(
      new THREE.Mesh(
        dg,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          side: THREE.BackSide,
        }),
      ),
    );
    const panel = (w, h, x, y, z, r, g, b) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(r, g, b),
          side: THREE.DoubleSide,
        }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      sc.add(m);
    };
    panel(16, 11, -12, 15, 16, 7, 6.8, 6.3);
    panel(3, 20, 22, 4, -6, 4.5, 3.6, 2.6);
    panel(10, 3, 4, -8, 18, 2.6, 2.3, 2);
    panel(6, 6, -20, -2, -10, 2.2, 2, 1.9);
    const pm = new THREE.PMREMGenerator(R),
      rt = pm.fromScene(sc, 0.03);
    pm.dispose();
    dg.dispose();
    return rt;
  } catch (e) {
    return null;
  }
}
function make(p) {
  const G = new THREE.Group(),
    W = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      side: THREE.DoubleSide,
    }),
    K = new THREE.MeshStandardMaterial({
      color: 0x1a1414,
      roughness: 0.35,
      metalness: 0.25,
    }),
    tx = label(
      p.id === "wash"
        ? "FACE WASH"
        : p.id === "serum"
          ? "FACE SERUM"
          : "FACE SCRUB",
      p.ac,
    );
  const L = (pts, m) =>
    new THREE.Mesh(
      new THREE.LatheGeometry(
        pts.map((a) => new THREE.Vector2(a[0], a[1])),
        56,
      ),
      m,
    );
  const wrap = (r, h, y, a) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, h, 56, 1, true, -a / 2, a),
      new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5 }),
    );
    m.position.y = y;
    return m;
  };
  const cyl = (a, b, h, y, m) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 56), m);
    o.position.y = y;
    return o;
  };
  if (p.id === "wash") {
    G.add(
      L(
        [
          [0, -1.15],
          [0.55, -1.15],
          [0.82, -0.95],
          [0.88, -0.4],
          [0.88, 1],
          [0.62, 1.45],
          [0.12, 1.58],
          [0, 1.58],
        ],
        W,
      ),
      cyl(0.55, 0.52, 0.62, -1.46, K),
      wrap(0.895, 1.35, 0.1, Math.PI * 0.95),
    );
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.07), W);
    f.position.y = 1.62;
    G.add(f);
  } else if (p.id === "serum") {
    const gl = new THREE.MeshPhysicalMaterial({
      color: 0xe9a898,
      transparent: true,
      opacity: 0.72,
      roughness: 0.08,
      clearcoat: 1,
      side: THREE.DoubleSide,
    });
    const li = cyl(
      0.8,
      0.8,
      1.5,
      -0.65,
      new THREE.MeshStandardMaterial({ color: 0xf3c2b0, roughness: 0.2 }),
    );
    const bu = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 32, 24),
      new THREE.MeshStandardMaterial({ color: 0xc97b6e, roughness: 0.55 }),
    );
    bu.scale.y = 1.6;
    bu.position.y = 2;
    G.add(
      L(
        [
          [0, -1.5],
          [0.78, -1.5],
          [0.95, -1.3],
          [0.95, 0.7],
          [0.75, 1],
          [0.45, 1.1],
          [0.45, 1.22],
          [0, 1.22],
        ],
        gl,
      ),
      li,
      cyl(0.52, 0.52, 0.38, 1.4, K),
      bu,
      wrap(0.965, 1, -0.2, Math.PI * 0.9),
    );
    G.position.y = -0.25;
  } else {
    G.add(
      cyl(1.25, 1.2, 1.5, -0.4, W),
      cyl(1.31, 1.31, 0.58, 0.64, K),
      wrap(1.262, 0.95, -0.35, Math.PI * 0.9),
    );
    G.scale.setScalar(1.25);
    G.position.y = -0.2;
  }
  const o = new THREE.Group();
  o.add(G);
  return o;
}
export default function Glow3D({ onAdd }) {
  const cv = useRef(),
    box = useRef(),
    [i, setI] = useState(0),
    [inView, setInView] = useState(false),
    [vidOk, setVidOk] = useState(true),
    vid = useRef(),
    [g, setG] = useState(55),
    S = useRef({ g: 55, i: 0, ok: true, pick: null });
  S.current.g = g / 100;
  S.current.ok = vidOk;
  useEffect(() => {
    S.current.pick && S.current.pick();
  }, [vidOk]);
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (vidOk && i === 0 && inView) {
      const pr = v.play();
      pr && pr.catch(() => {});
    } else v.pause();
  }, [i, inView, vidOk]);
  useEffect(() => {
    let R;
    try {
      R = new THREE.WebGLRenderer({
        canvas: cv.current,
        antialias: true,
        alpha: true,
      });
    } catch (e) {
      return;
    }
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    const sc = new THREE.Scene(),
      cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    sc.add(new THREE.HemisphereLight(0xffffff, 0xf0cfc4, 0.95));
    const k = new THREE.DirectionalLight(0xffffff, 0.95);
    k.position.set(3, 5, 6);
    sc.add(k);
    const rim = new THREE.PointLight(0xffd6c6, 0.9, 24);
    rim.position.set(-5, 2, -3);
    sc.add(rim);
    const U = { uGlow: { value: 0 } },
      env = beadEnv(R),
      norm = poreNormalMap(),
      beadGeo = new THREE.SphereGeometry(1, 36, 24),
      beadMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0,
        reflectivity: 0.55,
        clearcoat: 0.7,
        clearcoatRoughness: 0.06,
        envMap: env ? env.texture : null,
        envMapIntensity: 1.15,
        normalMap: norm,
        normalScale: new THREE.Vector2(0.7, 0.7),
      });
    // inner glow: the bead lights up from within (stronger toward its centre), with a warm gel edge
    beadMat.onBeforeCompile = (sh) => {
      sh.uniforms.uGlow = U.uGlow;
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uGlow;")
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float nv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
          totalEmissiveRadiance += diffuseColor.rgb * pow(nv, 1.4) * (0.05 + 0.55 * uGlow);
          totalEmissiveRadiance += vec3(1.0, 0.82, 0.5) * pow(1.0 - nv, 2.5) * (0.02 + 0.16 * uGlow);`,
        );
    };
    beadMat.customProgramCacheKey = () => "bead-gel-1";
    const N = 240,
      mesh = new THREE.InstancedMesh(beadGeo, beadMat, N);
    mesh.frustumCulled = false;
    sc.add(mesh);
    const d = Array.from({ length: N }, () => ({
      a: Math.random() * 6.28,
      r: 1.9 + Math.random() * 2.4,
      y: (Math.random() - 0.5) * 4.4,
      s: (0.3 + Math.random()) * (Math.random() < 0.5 ? -1 : 1),
      z: 0.05 + Math.random() * 0.1,
      t: Math.random(),
      k: Math.random(),
    }));
    const D = new THREE.Object3D(),
      c0 = new THREE.Color(0xfffaf3),
      c1 = new THREE.Color(0xf8dc92),
      c2 = new THREE.Color(0xf0ae2e),
      col = new THREE.Color();
    let grp,
      pop = 0,
      user = 0,
      rv = 0,
      drag = false,
      lx = 0,
      gs = 0,
      raf,
      hw = 4,
      hh = 2.4,
      vis = true;
    const build = () => {
      if (grp) sc.remove(grp);
      grp =
        S.current.ok && S.current.i === 0
          ? new THREE.Group()
          : make(P[S.current.i]);
      sc.add(grp);
      pop = 0;
    };
    S.current.pick = build;
    build();
    document.fonts?.ready.then(build);
    const size = () => {
      const w = box.current.clientWidth,
        h = box.current.clientHeight,
        a = w / h;
      R.setSize(w, h, false);
      cam.aspect = a;
      cam.updateProjectionMatrix();
      cam.position.set(0, 0.1, Math.max(9, 2.3 / (0.268 * a)));
      hh = cam.position.z * 0.268 * 0.98;
      hw = hh * a;
    };
    size();
    addEventListener("resize", size);
    const c = cv.current;
    const dn = (e) => {
        drag = true;
        lx = e.clientX;
        c.setPointerCapture(e.pointerId);
      },
      mv = (e) => {
        if (!drag) return;
        rv = (e.clientX - lx) * 0.012;
        user += rv;
        lx = e.clientX;
      },
      up = () => {
        drag = false;
      };
    c.addEventListener("pointerdown", dn);
    c.addEventListener("pointermove", mv);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    const io = new IntersectionObserver((e) => {
      vis = e[0].isIntersecting;
      setInView(vis);
    });
    io.observe(box.current);
    const t0 = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!vis) return;
      const t = (now - t0) / 1000;
      gs += (S.current.g - gs) * 0.08;
      pop = Math.min(1, pop + 0.05);
      grp.scale.setScalar(0.2 + 0.8 * (1 - Math.pow(1 - pop, 3)));
      if (!drag) {
        rv *= 0.94;
        user += rv;
        if (Math.abs(rv) < 0.003)
          user += (Math.round(user / 6.2832) * 6.2832 - user) * 0.025;
      }
      grp.rotation.y = user + Math.sin(t * 0.6) * 0.22;
      grp.position.y = Math.sin(t * 0.9) * 0.06;
      U.uGlow.value = gs;
      d.forEach((p, n) => {
        const a = p.a + t * p.s * 0.18,
          sz = p.z * (0.55 + gs * 0.9);
        let x = Math.cos(a) * p.r,
          y = p.y + Math.sin(t * 0.7 + n) * 0.12,
          z = Math.sin(a) * p.r * 0.55;
        // never pass through the product
        if (Math.abs(y) < 2.5) {
          const need = CLR[S.current.i] + sz + 0.06,
            dd = Math.hypot(x, z);
          if (dd < need) {
            const f = need / Math.max(dd, 1e-3);
            x *= f;
            z *= f;
          }
        }
        // never cross the edge of the view
        const k = cam.position.z / (cam.position.z - z);
        x = soft(x * k, hw - sz * k) / k;
        y = soft((y - cam.position.y) * k, hh - sz * k) / k + cam.position.y;
        D.position.set(x, y, z);
        D.scale.setScalar(sz);
        D.rotation.set(t * 0.2 + n, n, 0);
        D.updateMatrix();
        mesh.setMatrixAt(n, D.matrix);
        col
          .copy(c0)
          .lerp(c1, sm((gs - p.t * 0.45) / 0.55))
          .lerp(c2, sm((gs - 0.45) / 0.55) * (0.65 + 0.35 * p.k));
        mesh.setColorAt(n, col);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
      R.render(sc, cam);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      io.disconnect();
      beadGeo.dispose();
      beadMat.dispose();
      norm.dispose();
      env && env.dispose();
      R.dispose();
    };
  }, []);
  const pick = (n) => {
      S.current.i = n;
      setI(n);
      S.current.pick && S.current.pick();
    },
    p = P[i];
  let st = "Dull";
  STAGES.forEach((s) => {
    if (g >= s[0]) st = s[1];
  });
  return (
    <section
      className="g3"
      id="glow"
      ref={box}
      style={{ "--ac": p.ac, background: p.bg }}
    >
      <div
        className="g3n"
        aria-hidden="true"
        style={{ fontWeight: Math.round(100 + g * 8) }}
      >
        {g}
      </div>
      {i === 0 && vidOk && (
        <video
          ref={vid}
          className="g3v"
          src="/images/facewash-3d.webm"
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onError={() => setVidOk(false)}
        />
      )}
      <canvas ref={cv} aria-label="3D product. Drag to spin it." />
      <div className="g3u">
        <h2>
          Drag the glow <em>up.</em>
        </h2>
        <div className="g3t" role="group" aria-label="Choose a product">
          {P.map((q, n) => (
            <button key={q.id} aria-pressed={n === i} onClick={() => pick(n)}>
              <i style={{ background: q.ac }} />
              {q.n}
            </button>
          ))}
        </div>
        <aside className="g3i">
          <small>{p.t}</small>
          <h3>{p.n}</h3>
          <div>
            <b>&#8377;{p.p}</b>
            <button className="btn dark" onClick={() => onAdd(p.n)}>
              Add to bag
            </button>
          </div>
        </aside>
        <div className="g3c">
          <div>
            <span>
              Skin state: <b>{st}</b>
            </span>
            <span>
              Glow <b>{g}</b>/100
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={g}
            onChange={(e) => setG(+e.target.value)}
            aria-label="Glow level"
          />
        </div>
      </div>
    </section>
  );
}
