import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  EdgesGeometry,
  FogExp2,
  Group,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

export function grayMaterial(o) {
  const e = new MeshBasicMaterial();
  e.color.setScalar(o);
  return e;
}

export const metalMaterial = () =>
  new MeshStandardMaterial({
    color: "#2a3140",
    metalness: 0.85,
    roughness: 0.35,
  });

export const darkMetalMaterial = () =>
  new MeshStandardMaterial({
    color: "#151a24",
    metalness: 0.7,
    roughness: 0.45,
  });

export function canvasMaterial(o, e, i) {
  const l = Math.max(64, Math.round((256 * e) / o));
  const c = () => {
    const y = document.createElement("canvas");
    y.width = 256;
    y.height = l;
    return y;
  };
  const d = c();
  const m = c();
  const p = d.getContext("2d");
  const v = m.getContext("2d");
  v.fillStyle = "#000";
  v.fillRect(0, 0, 256, l);
  i(p, v, 256, l);
  const g = new CanvasTexture(d);
  g.colorSpace = SRGBColorSpace;
  g.anisotropy = 8;
  const S = new CanvasTexture(m);
  S.colorSpace = SRGBColorSpace;
  return new MeshStandardMaterial({
    map: g,
    emissiveMap: S,
    emissive: "#ffffff",
    emissiveIntensity: 0.6,
    metalness: 0.5,
    roughness: 0.4,
  });
}

export const roundRect = (o, e, i, r, l, c) => {
  o.fillStyle = c;
  o.beginPath();
  o.arc(i, r, l, 0, Math.PI * 2);
  o.fill();
  e.fillStyle = c;
  e.beginPath();
  e.arc(i, r, l * 1.3, 0, Math.PI * 2);
  e.fill();
};

export const seededRandom = (o) => {
  let e = o;
  return () => (e = (e * 9301 + 49297) % 233280) / 233280;
};

export function drawRack(o, e, i) {
  return (r, l, c, d) => {
    const m = seededRandom(i);
    r.fillStyle = "#0d1118";
    r.fillRect(0, 0, c, d);
    const p = d / o;
    for (let v = 0; v < o; v++) {
      const g = v * p;
      r.fillStyle = v % 3 === 0 ? "#2b3342" : "#222936";
      r.fillRect(8, g + 3, c - 16, p - 6);
      r.strokeStyle = "#4a5568";
      r.lineWidth = 2;
      r.strokeRect(8, g + 3, c - 16, p - 6);
      for (let S = 0; S < 6; S++) {
        r.fillStyle = "#11151d";
        r.fillRect(16 + S * 22, g + 8, 18, p - 16);
        r.fillStyle = "#3a4252";
        r.fillRect(18 + S * 22, g + p / 2 - 1, 14, 2);
        if (m() > 0.25) {
          roundRect(
            r,
            l,
            25 + S * 22,
            g + p - 11,
            1.8,
            m() > 0.85 ? "#fbbf24" : "#4ade80",
          );
        }
      }
      r.fillStyle = "#0b0e14";
      for (let S = 156; S < c - 40; S += 7) {
        for (let y = g + 9; y < g + p - 9; y += 7) {
          r.fillRect(S, y, 4, 4);
        }
      }
      roundRect(r, l, c - 28, g + p / 2, 3, e);
      roundRect(r, l, c - 18, g + p / 2, 2.4, "#60a5fa");
    }
  };
}

export function drawPanel(o, e, i) {
  return (r, l, c, d) => {
    const m = seededRandom(i);
    r.fillStyle = "#0d1118";
    r.fillRect(0, 0, c, d);
    const p = d / o;
    for (let v = 0; v < o; v++) {
      const g = v * p;
      r.fillStyle = "#1f2531";
      r.fillRect(6, g + 4, c - 12, p - 8);
      const S = 12;
      const y = (c - 24) / S;
      for (let k = 0; k < S; k++) {
        const x = 12 + k * y;
        r.fillStyle = "#353d4c";
        r.fillRect(x + 1, g + 9, y - 3, p - 18);
        r.fillStyle = "#151a23";
        r.fillRect(x + 3, g + 14, y - 7, p - 34);
        roundRect(
          r,
          l,
          x + y / 2 - 1,
          g + p - 15,
          1.8,
          m() > 0.15 ? (m() > 0.9 ? "#fbbf24" : e) : "#1f2937",
        );
      }
    }
  };
}

export function drawWindows(o, e, i, r) {
  return (l, c, d, m) => {
    const p = seededRandom(i);
    l.fillStyle = "#1c222d";
    l.fillRect(0, 0, d, m);
    l.strokeStyle = "#4a5568";
    l.lineWidth = 3;
    l.strokeRect(3, 3, d - 6, m - 6);
    let v = 14;
    if (r) {
      l.fillStyle = r;
      l.fillRect(8, 8, 46, m - 16);
      c.fillStyle = r;
      c.fillRect(8, 8, 46, 4);
      l.fillStyle = "#fff";
      l.beginPath();
      l.moveTo(31, m / 2 - 14);
      l.lineTo(45, m / 2 - 8);
      l.lineTo(43, m / 2 + 6);
      l.lineTo(31, m / 2 + 15);
      l.lineTo(19, m / 2 + 6);
      l.lineTo(17, m / 2 - 8);
      l.closePath();
      l.fill();
      v = 62;
    }
    const g = Math.floor((d - v - 30) / 15);
    const S = (m - 16) / o;
    for (let y = 0; y < o; y++) {
      for (let k = 0; k < g; k++) {
        const x = v + k * 15;
        const A = 8 + y * S;
        l.fillStyle = "#07090d";
        l.fillRect(x, A + S * 0.35, 12, S * 0.5);
        l.fillStyle = "#2d3646";
        l.fillRect(x + 4, A + S * 0.35, 4, 3);
        if (p() > 0.3) {
          roundRect(
            l,
            c,
            x + 6,
            A + S * 0.2,
            1.6,
            p() > 0.8 ? "#fbbf24" : "#4ade80",
          );
        }
      }
    }
    roundRect(l, c, d - 16, m / 2, 3.5, e);
  };
}

export function drawScreen(o) {
  return (e, i, r, l) => {
    const c = (d, m) => {
      d.fillStyle = "#0b1224";
      d.fillRect(0, 0, r, l);
      d.fillStyle = o;
      d.globalAlpha = m;
      d.fillRect(0, 0, r, l * 0.14);
      d.globalAlpha = 1;
      d.fillStyle = "#e2e8f0";
      d.globalAlpha = 0.85 * m;
      d.fillRect(r * 0.06, l * 0.24, r * 0.5, l * 0.07);
      d.globalAlpha = 0.35 * m;
      for (let p = 0; p < 3; p++) {
        d.fillRect(
          r * 0.06,
          l * (0.38 + p * 0.1),
          r * (0.7 - p * 0.12),
          l * 0.05,
        );
      }
      d.globalAlpha = m;
      d.fillStyle = "#22c55e";
      d.fillRect(r * 0.06, l * 0.76, r * 0.32, l * 0.11);
      d.fillStyle = "#334155";
      d.fillRect(r * 0.62, l * 0.24, r * 0.32, l * 0.42);
      d.globalAlpha = 1;
    };
    c(e, 1);
    c(i, 0.9);
  };
}

export function drawDevice(o) {
  return (e, i, r, l) => {
    e.fillStyle = "#1c222d";
    e.fillRect(0, 0, r, l);
    e.strokeStyle = "#4a5568";
    e.lineWidth = 3;
    e.strokeRect(3, 3, r - 6, l - 6);
    e.fillStyle = "#06222a";
    e.fillRect(18, 14, 110, l * 0.3);
    i.fillStyle = "#22d3ee";
    i.globalAlpha = 0.7;
    i.fillRect(24, 22, 70, 6);
    i.globalAlpha = 1;
    for (let c = 0; c < 3; c++) {
      for (let d = 0; d < 4; d++) {
        e.fillStyle = "#3b4454";
        e.fillRect(150 + c * 26, 12 + d * ((l - 24) / 4), 20, (l - 24) / 4 - 6);
      }
    }
    e.strokeStyle = o;
    e.lineWidth = 5;
    e.beginPath();
    e.arc(60, l * 0.72, 12, Math.PI, 0);
    e.stroke();
    e.fillStyle = o;
    e.fillRect(44, l * 0.72, 32, 22);
    i.fillStyle = o;
    i.fillRect(44, l * 0.72, 32, 4);
  };
}

export function box(o, e, i, r, l, c) {
  const d = metalMaterial();
  const m = [d, d, darkMetalMaterial(), darkMetalMaterial(), r, d];
  const p = new Mesh(new BoxGeometry(o, e, i), m);
  p.position.y = e / 2;
  const v = new LineBasicMaterial({
    color: l,
    transparent: true,
    opacity: 0.2,
  });
  const g = new LineSegments(new EdgesGeometry(p.geometry), v);
  p.add(g);
  c.panels.push(r);
  c.outlines.push(v);
  return p;
}

export function buildModel(o, e, i) {
  const r = {
    group: new Group(),
    top: 4,
    panels: [],
    outlines: [],
    animated: [],
  };
  const r_group = r.group;
  const c = (d) => {
    r_group.add(d);
    return d;
  };
  if (o === "rack" || o === "build") {
    const d = o === "build" ? 5.6 : 7.6;
    c(
      box(
        3.2,
        d,
        3,
        canvasMaterial(3.2, d, drawRack(o === "build" ? 5 : 8, e, i)),
        e,
        r,
      ),
    );
    for (const v of [-1.62, 1.62]) {
      c(
        new Mesh(new BoxGeometry(0.12, d + 0.2, 0.12), darkMetalMaterial()),
      ).position.set(v, d / 2, 1.52);
    }
    const p = c(new Mesh(new BoxGeometry(3.4, 0.2, 3.2), darkMetalMaterial()));
    p.position.y = d + 0.1;
    r.top = d + 0.2;
  } else if (o === "storage") {
    c(box(3.2, 6.2, 3, canvasMaterial(3.2, 6.2, drawPanel(5, e, i)), e, r));
    r.top = 6.3;
  } else if (o === "appliance") {
    c(box(3.6, 2.4, 3, canvasMaterial(3.6, 2.4, drawRack(2, e, i)), e, r));
    r.top = 2.5;
  } else if (o === "switch" || o === "lb") {
    const d = o === "lb" ? 1.6 : 2.2;
    c(
      box(
        4,
        d,
        2.6,
        canvasMaterial(4, d, drawWindows(o === "lb" ? 2 : 3, e, i)),
        e,
        r,
      ),
    );
    for (let m = 0; m < 6; m++) {
      const p = new Mesh(
        new CylinderGeometry(0.035, 0.035, 0.9, 6),
        new MeshStandardMaterial({
          color: m % 2 ? "#0ea5e9" : "#facc15",
          roughness: 0.6,
        }),
      );
      p.position.set(-1.4 + m * 0.45, d * 0.35, 1.38);
      p.rotation.x = 0.5;
      c(p);
    }
    r.top = d + 0.1;
  } else if (o === "firewall") {
    c(
      box(
        4,
        1.8,
        2.8,
        canvasMaterial(4, 1.8, drawWindows(2, e, i, "#ea580c")),
        e,
        r,
      ),
    );
    r.top = 1.9;
  } else if (o === "router") {
    c(box(3.4, 1.2, 2.4, canvasMaterial(3.4, 1.2, drawWindows(1, e, i)), e, r));
    for (const d of [-1.2, 1.2]) {
      const m = c(
        new Mesh(
          new CylinderGeometry(0.07, 0.09, 2.2, 10),
          darkMetalMaterial(),
        ),
      );
      m.position.set(d, 2.3, -0.9);
      m.rotation.z = d < 0 ? 0.25 : -0.25;
      const p = c(
        new Mesh(
          new SphereGeometry(0.12, 12, 12),
          new MeshBasicMaterial({
            color: e,
          }),
        ),
      );
      p.position.set(d * 1.24, 3.4, -0.9);
      r.animated.push({
        obj: p,
        kind: "blink",
        phase: d,
      });
    }
    r.top = 3.4;
  } else if (o === "hsm") {
    c(box(3, 1.6, 2.6, canvasMaterial(3, 1.6, drawDevice(e)), e, r));
    r.top = 1.7;
  } else if (o === "laptop") {
    const d = c(new Mesh(new BoxGeometry(4.2, 0.22, 3), metalMaterial()));
    d.position.y = 0.11;
    const m = c(
      new Mesh(
        new PlaneGeometry(3.6, 1.7),
        new MeshStandardMaterial({
          color: "#0f131b",
          roughness: 0.8,
        }),
      ),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.23, -0.35);
    const p = canvasMaterial(4, 2.6, drawScreen(e));
    const v = new Mesh(new BoxGeometry(4.2, 2.8, 0.12), [
      metalMaterial(),
      metalMaterial(),
      metalMaterial(),
      metalMaterial(),
      p,
      metalMaterial(),
    ]);
    const g = new Group();
    g.position.set(0, 0.22, -1.45);
    g.rotation.x = -0.32;
    v.position.y = 1.4;
    g.add(v);
    c(g);
    const S = new LineBasicMaterial({
      color: e,
      transparent: true,
      opacity: 0.2,
    });
    v.add(new LineSegments(new EdgesGeometry(v.geometry), S));
    r.panels.push(p);
    r.outlines.push(S);
    r.top = 3;
  } else {
    const d = canvasMaterial(4.4, 2.6, drawScreen(e));
    const m = new Mesh(new BoxGeometry(4.6, 2.8, 0.16), [
      darkMetalMaterial(),
      darkMetalMaterial(),
      darkMetalMaterial(),
      darkMetalMaterial(),
      d,
      darkMetalMaterial(),
    ]);
    m.position.y = 2.6;
    c(m);
    const p = new LineBasicMaterial({
      color: e,
      transparent: true,
      opacity: 0.2,
    });
    m.add(new LineSegments(new EdgesGeometry(m.geometry), p));
    const v = c(new Mesh(new BoxGeometry(0.3, 1.2, 0.3), metalMaterial()));
    v.position.y = 0.7;
    const g = c(new Mesh(new BoxGeometry(1.6, 0.12, 1), metalMaterial()));
    g.position.y = 0.06;
    c(
      box(1.1, 2.6, 2.4, canvasMaterial(1.1, 2.6, drawRack(3, e, 3)), e, r),
    ).position.set(3.1, 1.3, 0);
    c(
      new Mesh(new BoxGeometry(0.8, 0.25, 1), darkMetalMaterial()),
    ).position.set(-2.8, 0.13, 0.6);
    c(
      new Mesh(
        new BoxGeometry(0.6, 0.03, 0.9),
        new MeshStandardMaterial({
          color: "#facc15",
          metalness: 0.6,
          roughness: 0.3,
        }),
      ),
    ).position.set(-2.8, 0.3, 0.9);
    r.panels.push(d);
    r.outlines.push(p);
    r.top = 4.1;
  }
  return r;
}

export const modelKinds = {
  resident: "laptop",
  agent: "desktop",
  dns: "router",
  waf: "firewall",
  alb: "lb",
  gateway: "switch",
  bff: "rack",
  domain: "rack",
  worker: "rack",
  control: "storage",
  sql: "storage",
  s3: "storage",
  redis: "appliance",
  queue: "appliance",
  pubsub: "appliance",
  secrets: "hsm",
  cicd: "build",
};

export const SCALE = 0.62;

export const toWorld = (o) =>
  new Vector3((o.x - 50) * SCALE, 0, (o.y - 50) * SCALE);

export const smoothstep = (o) =>
  o <= 0 ? 0 : o >= 1 ? 1 : o * o * (3 - 2 * o);

export class JourneyScene {
  constructor(e, i, r, l = "high") {
    this.zoneRect = r;
    this.renderer = new WebGLRenderer({
      canvas: e,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(
      l === "high" ? Math.min(window.devicePixelRatio, 2) : 1,
    );
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.scene.background = new Color("#02050f");
    this.scene.fog = new FogExp2("#040a1c", 0.0105);
    const c = new PMREMGenerator(this.renderer);
    this.scene.environment = c.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    this.scene.add(new HemisphereLight("#7dd3fc", "#0b1020", 0.55));
    const d = new DirectionalLight("#c4b5fd", 0.9);
    d.position.set(-30, 50, 20);
    this.scene.add(d);
    this.buildFloor();
    for (const g of i) {
      this.buildNode(g);
    }
    ({ loop: this.zone, fill: this.zoneFill } = this.buildZone());
    this.dust = this.buildDust(l === "high" ? 1400 : 600);
    this.ready = Promise.all(i.map((g) => this.buildBadge(g))).then(() => {});
    this.flowLine = new Line(
      new BufferGeometry(),
      new LineBasicMaterial({
        color: "#5eead4",
        transparent: true,
        opacity: 0.18,
      }),
    );
    this.scene.add(this.flowLine);
    const m = new Float32Array(480);
    const p = new BufferGeometry();
    p.setAttribute("position", new BufferAttribute(m, 3));
    this.flow = new Points(
      p,
      new PointsMaterial({
        color: "#99f6e4",
        size: 0.42,
        transparent: true,
        opacity: 0.85,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.scene.add(this.flow);
    this.core = new Mesh(
      new SphereGeometry(0.75, 32, 32),
      new MeshBasicMaterial({
        color: "#ffffff",
      }),
    );
    const v = new Mesh(
      new SphereGeometry(1.35, 32, 32),
      new MeshBasicMaterial({
        color: "#5eead4",
        transparent: true,
        opacity: 0.35,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.core.add(v);
    this.coreLight = new PointLight("#5eead4", 60, 30, 2);
    this.core.add(this.coreLight);
    this.scene.add(this.core);
    for (let g = 0; g < 14; g++) {
      const S = new Mesh(
        new SphereGeometry(0.5 * (1 - g / 16), 16, 16),
        new MeshBasicMaterial({
          color: g < 6 ? "#a5f3fc" : "#a78bfa",
          transparent: true,
          opacity: 0.55 * (1 - g / 14),
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      );
      this.trail.push(S);
      this.scene.add(S);
    }
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new Vector2(1024, 576), 0.95, 0.55, 0.22);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }
  zoneRect;
  renderer;
  scene = new Scene();
  camera = new PerspectiveCamera(38, 16 / 9, 0.1, 400);
  composer;
  bloom;
  built = new Map();
  flow;
  flowLine;
  curve = null;
  core;
  coreLight;
  trail = [];
  zone;
  zoneFill;
  dust;
  badges = new Map();
  ready;
  current = null;
  sceneStart = 0;
  camFrom = {
    pos: new Vector3(30, 40, 60),
    look: new Vector3(),
  };
  camTo = {
    pos: new Vector3(30, 40, 60),
    look: new Vector3(),
  };
  lastT = 0;
  resize(e, i) {
    this.renderer.setSize(e, i, false);
    this.composer.setSize(e, i);
    this.bloom.resolution.set(e, i);
    this.camera.aspect = e / i;
    this.camera.updateProjectionMatrix();
  }
  setScene(e, i, r) {
    this.camFrom = {
      pos: this.camera.position.clone(),
      look: this.lookNow.clone(),
    };
    if (!this.current) {
      this.camFrom = this.cameraFor(i, e, true);
    }
    this.camTo = this.cameraFor(i, e, false);
    this.current = i;
    this.sceneStart = r;
    const l = i.path.map((c) => this.built.get(c)).filter((c) => !!c);
    if (l.length >= 2) {
      const c = [];
      l.forEach((d, m) => {
        const p = toWorld(d.node).setY(d.top * 0.55);
        if (m > 0) {
          const v = toWorld(l[m - 1].node).setY(l[m - 1].top * 0.55);
          const g = v.clone().lerp(p, 0.5);
          g.y += 4.5 + v.distanceTo(p) * 0.18;
          c.push(g);
        }
        c.push(p);
      });
      this.curve = new CatmullRomCurve3(c, false, "centripetal");
      this.flowLine.geometry.dispose();
      this.flowLine.geometry = new BufferGeometry().setFromPoints(
        this.curve.getPoints(220),
      );
    } else {
      this.curve = null;
      this.flowLine.geometry.dispose();
      this.flowLine.geometry = new BufferGeometry();
    }
  }
  hereId = null;
  project(e, i, r) {
    const l = this.built.get(e);
    if (!l) {
      return null;
    }
    const c = toWorld(l.node)
      .setY(l.top + 2.2)
      .project(this.camera);
    return {
      x: (c.x * 0.5 + 0.5) * i,
      y: (-c.y * 0.5 + 0.5) * r,
      visible: c.z < 1,
    };
  }
  lookNow = new Vector3();
  update(e) {
    const i = Math.min(0.1, Math.max(0, e - this.lastT));
    this.lastT = e;
    const r = this.current;
    const l = e - this.sceneStart;
    const c = smoothstep(l / 2.6);
    const d = l * 0.035;
    const m = this.camTo.pos
      .clone()
      .sub(this.camTo.look)
      .applyAxisAngle(new Vector3(0, 1, 0), d)
      .add(this.camTo.look);
    this.camera.position.lerpVectors(this.camFrom.pos, m, c);
    this.lookNow.lerpVectors(this.camFrom.look, this.camTo.look, c);
    this.camera.lookAt(this.lookNow);
    const p = new Set(r?.active ?? []);
    for (const g of this.built.values()) {
      const S = p.has(g.node.id) ? 1 : 0;
      g.level += (S - g.level) * Math.min(1, i * 3.2);
      const y = 0.75 + 0.25 * Math.sin(e * 3 + g.node.x);
      for (const x of g.glowMats) {
        const A = x.userData.base ?? 1;
        x.opacity = A * (0.16 + 0.84 * g.level) * (g.level > 0.5 ? y : 1);
      }
      for (const x of g.dev.panels) {
        x.emissiveIntensity = 0.35 + 1.1 * g.level * (g.level > 0.5 ? y : 1);
      }
      for (const x of g.dev.outlines) {
        x.opacity = 0.18 + 0.82 * g.level * y;
      }
      for (const x of g.dev.animated) {
        x.obj.visible = Math.sin(e * 6 + x.phase * 3) > -0.3;
      }
      g.group.position.y =
        g.level * 0.6 + Math.sin(e * 1.2 + g.node.y) * 0.08 * g.level;
      g.spin.forEach(
        (x, A) => (x.rotation.y = e * (0.6 + A * 0.25) * (A % 2 ? -1 : 1)),
      );
      g.sway.forEach(
        (x) =>
          (x.rotation.y =
            Math.atan2(
              this.camera.position.x - g.group.position.x,
              this.camera.position.z - g.group.position.z,
            ) +
            Math.sin(e * 0.8) * 0.25),
      );
      g.orbit.forEach((x, A) => {
        const _ = e * 1.4 + (A * Math.PI * 2) / g.orbit.length;
        x.position.set(
          Math.cos(_) * 2.6,
          1.6 + Math.sin(_ * 2) * 0.4,
          Math.sin(_) * 2.6,
        );
      });
      g.halo.material.opacity = 0.05 + 0.5 * g.level * y;
      g.halo.scale.setScalar(1 + 0.12 * Math.sin(e * 2.4 + g.node.x));
      const k = this.badges.get(g.node.id);
      if (k) {
        k.material.opacity = 0.32 + 0.68 * g.level;
        k.position.y =
          g.top + 2.6 + g.level * 0.9 + Math.sin(e * 1.5 + g.node.x) * 0.15;
        k.scale.setScalar(2.6 + 1 * g.level);
      }
    }
    this.hereId = null;
    if (this.curve) {
      const g = 2.2 + (r?.path.length ?? 2) * 0.55;
      const S = smoothstep((l % g) / (g * 0.85));
      const y = this.curve.getPointAt(Math.min(0.999, S));
      this.core.visible = true;
      this.core.position.copy(y);
      this.trail.forEach((A, _) => {
        A.visible = true;
        A.position.copy(
          this.curve.getPointAt(Math.max(0, S - (_ + 1) * 0.012)),
        );
      });
      let k = Infinity;
      for (const A of r.path) {
        const _ = this.built.get(A);
        if (!_) {
          continue;
        }
        const b = toWorld(_.node)
          .setY(_.top * 0.55)
          .distanceTo(y);
        if (b < k) {
          k = b;
          this.hereId = A;
        }
      }
      const x = this.flow.geometry.getAttribute("position");
      for (let A = 0; A < x.count; A++) {
        const _ = this.curve.getPointAt((A / x.count + e * 0.12) % 1);
        x.setXYZ(A, _.x, _.y + Math.sin(A * 12.9 + e * 4) * 0.12, _.z);
      }
      x.needsUpdate = true;
      this.flow.visible = true;
      this.flowLine.visible = true;
    } else {
      this.core.visible = !!r;
      if (r) {
        const g = this.built.get(r.active[0]);
        if (g) {
          this.core.position.copy(
            toWorld(g.node).setY(g.top + 1.2 + Math.sin(e * 2) * 0.3),
          );
          this.hereId = g.node.id;
        }
      }
      this.trail.forEach((g) => (g.visible = false));
      this.flow.visible = false;
      this.flowLine.visible = false;
    }
    this.coreLight.intensity = 45 + 20 * Math.sin(e * 5);
    const v = r?.zone ? 1 : 0;
    this.zone.material.opacity = 0.18 + 0.7 * v * (0.7 + 0.3 * Math.sin(e * 2));
    this.zoneFill.material.opacity = 0.02 + 0.08 * v;
    this.dust.rotation.y = e * 0.01;
    this.dust.position.y = Math.sin(e * 0.2) * 0.5;
    this.composer.render();
  }
  dispose() {
    this.renderer.dispose();
  }
  cameraFor(e, i, r) {
    const l = e.active
      .map((y) => this.built.get(y))
      .filter((y) => !!y)
      .map((y) => toWorld(y.node));
    const c = l
      .reduce((y, k) => y.add(k), new Vector3())
      .multiplyScalar(1 / Math.max(1, l.length));
    const d = Math.max(6, ...l.map((y) => y.distanceTo(c)));
    const m = l.length > 5 || e.zone;
    const p = r ? 95 : m ? 62 : Math.min(54, 24 + d * 1.7);
    const v = MathUtils.degToRad(-38 + ((i * 23) % 50) - 25);
    const g = MathUtils.degToRad(m ? 42 : 30 + (i % 3) * 5);
    if (m) {
      c.set(0, 0, 0);
    }
    c.y = 2.5;
    return {
      pos: new Vector3(
        Math.sin(v) * Math.cos(g) * p,
        Math.sin(g) * p,
        Math.cos(v) * Math.cos(g) * p,
      ).add(c),
      look: c,
    };
  }
  buildNode(e) {
    const e_color = e.color;
    const r = buildModel(
      modelKinds[e.id] ?? "rack",
      e_color,
      e.id.length * 17 + Math.round(e.x),
    );
    const { group, top } = r;
    group.rotation.y = -0.45;
    const d = [];
    const m = [];
    const p = [];
    const v = [];
    const g = new Mesh(
      new RingGeometry(2.6, 3.4, 64),
      new MeshBasicMaterial({
        color: e_color,
        transparent: true,
        opacity: 0.1,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
    g.rotation.x = -Math.PI / 2;
    g.position.y = 0.05;
    group.add(g);
    const S = toWorld(e);
    group.position.set(S.x, 0, S.z);
    this.scene.add(group);
    this.built.set(e.id, {
      node: e,
      group: group,
      glowMats: d,
      spin: m,
      sway: p,
      orbit: v,
      halo: g,
      top: top,
      level: 0,
      dev: r,
    });
  }
  buildFloor() {
    const i = new ShaderMaterial({
      transparent: true,
      uniforms: {
        uA: {
          value: new Color("#2dd4bf"),
        },
        uB: {
          value: new Color("#8b5cf6"),
        },
      },
      vertexShader:
        "varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: `
        varying vec2 vUv; varying vec3 vP; uniform vec3 uA; uniform vec3 uB;
        float grid(vec2 p, float s, float w){ vec2 g = abs(fract(p/s - 0.5) - 0.5) / fwidth(p/s); return 1.0 - min(min(g.x, g.y) / w, 1.0); }
        void main(){
          float d = length(vP.xy) / 70.0;
          float fade = smoothstep(1.0, 0.15, d);
          float g1 = grid(vP.xy, 2.0, 1.0) * 0.06;
          float g2 = grid(vP.xy, 10.0, 1.4) * 0.16;
          vec3 col = mix(uA, uB, smoothstep(-40.0, 40.0, vP.x)) * (g1 + g2);
          col += vec3(0.02, 0.05, 0.10) * (1.0 - d);
          gl_FragColor = vec4(col, (g1 + g2 + 0.35) * fade);
        }`,
      extensions: {
        derivatives: true,
      },
    });
    const r = new Mesh(new PlaneGeometry(140, 140), i);
    r.rotation.x = -Math.PI / 2;
    this.scene.add(r);
    const l = 900;
    const c = new Float32Array(l * 3);
    for (let m = 0; m < l; m++) {
      const p = 150 + ((m * 7919) % 100);
      const v = (m * 2.399) % (Math.PI * 2);
      const g = ((m * 0.618) % 1) * 0.9 + 0.05;
      c.set(
        [
          Math.cos(v) * p * Math.cos(g),
          Math.sin(g) * p,
          Math.sin(v) * p * Math.cos(g),
        ],
        m * 3,
      );
    }
    const d = new BufferGeometry();
    d.setAttribute("position", new BufferAttribute(c, 3));
    this.scene.add(
      new Points(
        d,
        new PointsMaterial({
          color: "#c7d2fe",
          size: 0.9,
          sizeAttenuation: true,
          transparent: true,
          opacity: 0.7,
          fog: false,
        }),
      ),
    );
  }
  buildZone() {
    const e = this.zoneRect;
    const i = toWorld({
      x: e.x1,
      y: e.y1,
    });
    const r = toWorld({
      x: e.x2,
      y: e.y2,
    });
    const l = [
      new Vector3(i.x, 0.1, i.z),
      new Vector3(r.x, 0.1, i.z),
      new Vector3(r.x, 0.1, r.z),
      new Vector3(i.x, 0.1, r.z),
    ];
    const c = new LineLoop(
      new BufferGeometry().setFromPoints(l),
      new LineBasicMaterial({
        color: "#a78bfa",
        transparent: true,
        opacity: 0.2,
      }),
    );
    this.scene.add(c);
    const d = new Mesh(
      new PlaneGeometry(r.x - i.x, r.z - i.z),
      new MeshBasicMaterial({
        color: "#8b5cf6",
        transparent: true,
        opacity: 0.02,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
    d.rotation.x = -Math.PI / 2;
    d.position.set((i.x + r.x) / 2, 0.06, (i.z + r.z) / 2);
    this.scene.add(d);
    return {
      loop: c,
      fill: d,
    };
  }
  async buildBadge(e) {
    const i = new Image();
    i.src = `brand/${e.id}.svg`;
    try {
      await i.decode();
    } catch {
      return;
    }
    const r = 256;
    const l = document.createElement("canvas");
    l.width = r;
    l.height = r;
    const c = l.getContext("2d");
    const d = 44;
    const m = (x, A, _, b) => {
      c.beginPath();
      c.moveTo(x + d, A);
      c.arcTo(x + _, A, x + _, A + b, d);
      c.arcTo(x + _, A + b, x, A + b, d);
      c.arcTo(x, A + b, x, A, d);
      c.arcTo(x, A, x + _, A, d);
      c.closePath();
    };
    c.shadowColor = e.color;
    c.shadowBlur = 26;
    m(20, 20, r - 40, r - 40);
    c.fillStyle = "rgba(8, 14, 32, 0.92)";
    c.fill();
    c.shadowBlur = 0;
    c.lineWidth = 6;
    c.strokeStyle = e.color;
    c.stroke();
    const p = c.createLinearGradient(0, 20, 0, r / 2);
    p.addColorStop(0, "rgba(255,255,255,0.16)");
    p.addColorStop(1, "rgba(255,255,255,0)");
    m(26, 26, r - 52, r / 2 - 26);
    c.fillStyle = p;
    c.fill();
    const v = 150;
    c.drawImage(i, (r - v) / 2, (r - v) / 2, v, v);
    const g = new CanvasTexture(l);
    g.colorSpace = SRGBColorSpace;
    g.anisotropy = 4;
    const S = new Sprite(
      new SpriteMaterial({
        map: g,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    const y = this.built.get(e.id);
    const k = toWorld(e);
    S.position.set(k.x, (y?.top ?? 5) + 2.6, k.z);
    S.scale.setScalar(2.6);
    S.renderOrder = 5;
    this.scene.add(S);
    this.badges.set(e.id, S);
  }
  buildDust(e) {
    const i = new Float32Array(e * 3);
    for (let c = 0; c < e; c++) {
      const d = ((c * 9301 + 49297) % 233280) / 233280;
      const m = ((c * 4096 + 150889) % 714025) / 714025;
      const p = ((c * 1103515245 + 12345) % 2147483648) / 2147483648;
      i.set([(d - 0.5) * 90, m * 26 + 0.5, (p - 0.5) * 90], c * 3);
    }
    const r = new BufferGeometry();
    r.setAttribute("position", new BufferAttribute(i, 3));
    const l = new Points(
      r,
      new PointsMaterial({
        color: "#7dd3fc",
        size: 0.12,
        transparent: true,
        opacity: 0.55,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.scene.add(l);
    return l;
  }
}
