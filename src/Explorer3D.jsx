import "./Explorer3D.css";
import * as React from "react";

import {
  Vector3,
  Vector2,
  WebGLRenderer,
  ACESFilmicToneMapping,
  Color,
  FogExp2,
  PMREMGenerator,
  HemisphereLight,
  DirectionalLight,
  Scene,
  PerspectiveCamera,
  SphereGeometry,
  Raycaster,
  Texture,
  Mesh,
  MeshBasicMaterial,
  AdditiveBlending,
  Group,
  RingGeometry,
  DoubleSide,
  Box3,
  BoxGeometry,
  MeshStandardMaterial,
  PlaneGeometry,
  CylinderGeometry,
  LineBasicMaterial,
  LineSegments,
  EdgesGeometry,
  QuadraticBezierCurve3,
  TubeGeometry,
  CanvasTexture,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  ShaderMaterial,
} from "three";

import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import login3d from "./data/login3d.json";
import { buildModel } from "./journey/scene.js";
import { routes } from "./router.js";
const wt = (i, t) => Math.max(0, Math.min(i.beats.length - 1, Math.round(t)));
function kt(i, t) {
  const e = new Map(i.nodes.map((r) => [r.id, []]));

  const s = wt(i, t);
  for (let r = 0; r <= s; r++) {
    const a = i.beats[r];
    for (const [c, o] of a.lose) {
      e.set(
        c,
        (e.get(c) ?? []).filter((h) => h.label !== o),
      );
    }
    for (const [c, o, h] of a.gain) {
      e.get(c)?.push({
        label: o,
        kind: h,
      });
    }
  }
  return e;
}
function ut(i, t) {
  const e = [];
  for (const [s, r] of i.edges) {
    const a = s === t ? r : r === t ? s : null;

    if (a && !e.includes(a)) {
      e.push(a);
    }
  }
  return e;
}
function Ee(i, t) {
  const e = i.beats.findIndex((s) => s.stop === t);
  return e < 0 ? 0 : e;
}
const ft = 2.1;

const bt = (i) => (i <= 0 ? 0 : i >= 1 ? 1 : i * i * (3 - 2 * i));

const je = [
  {
    d: "M125 30 31.9 63.2l14.2 123.1L125 230l78.9-43.7 14.2-123.1z",
    fill: "#DD0031",
  },
  {
    d: "M125 30v22.2-.1V230l78.9-43.7 14.2-123.1L125 30z",
    fill: "#C3002F",
  },
  {
    d: "M125 52.1 66.8 182.6h21.7l11.7-29.2h49.4l11.7 29.2H183L125 52.1zm17 83.3h-34l17-40.9 17 40.9z",
    fill: "#fff",
  },
];

class Me {
  constructor(t, e, s) {
    this.host = t;
    this.data = e;
    this.opts = s;
    this.quality = s.quality;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "x3d-canvas";
    this.labels = document.createElement("div");
    this.labels.className = "x3d-labels";
    t.append(this.canvas, this.labels);
    try {
      this.renderer = new WebGLRenderer({
        canvas: this.canvas,
        antialias: s.quality === "high",
        powerPreference: "high-performance",
      });

      if (!this.renderer.getContext()) {
        throw new Error("webgl");
      }
    } catch {
      this.canvas.remove();
      this.labels.remove();
      throw new Error("webgl");
    }

    this.renderer.setPixelRatio(
      s.quality === "high" ? Math.min(window.devicePixelRatio, 1.5) : 1,
    );

    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.scene.background = new Color("#030712");
    this.scene.fog = new FogExp2("#050b1d", 0.0085);
    const r = new PMREMGenerator(this.renderer);
    this.envTex = r.fromScene(new RoomEnvironment(), 0.04).texture;
    r.dispose();
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.55;
    this.scene.add(new HemisphereLight("#7dd3fc", "#0b1020", 0.6));
    const a = new DirectionalLight("#e0e7ff", 1);
    a.position.set(-30, 50, 25);
    this.scene.add(a);
    this.buildFloor();

    e.nodes.forEach((c, o) => this.buildNode(c, o));

    for (const [c, o] of e.edges) {
      this.buildEdge(c, o);
    }
    this.buildAngularMark();
    this.camera.position.set(-24, 70, 92);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 24;
    this.controls.maxDistance = 380;
    this.controls.maxPolarAngle = 1.35;
    this.controls.target.set(0, 2, 0);

    this.controls.addEventListener("start", () => (this.cam = null));

    if (s.quality === "high") {
      this.enableBloom();
    }

    this.canvas.addEventListener("pointerdown", this.onDown);
    this.canvas.addEventListener("pointerup", this.onUp);
    this.canvas.addEventListener("webglcontextlost", this.onLost);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.resize();
    this.raf = requestAnimationFrame(this.loop);
  }
  host;
  data;
  opts;
  quality;
  disposed = false;
  canvas;
  labels;
  renderer;
  scene = new Scene();
  camera = new PerspectiveCamera(30, 16 / 9, 0.1, 600);
  controls;
  composer = null;
  bloom = null;
  envTex = null;
  views = new Map();
  edges = new Map();
  flying = [];
  packetGeo = new SphereGeometry(0.55, 24, 24);
  haloGeo = new SphereGeometry(1.1, 24, 24);
  current = -1;
  beatStart = 0;
  selected = null;
  raf = 0;
  frames = [];
  lastFrame = 0;
  cam = null;
  pickCbs = new Set();
  lostCbs = new Set();
  down = null;
  raycaster = new Raycaster();
  setBeat(t) {
    if (this.disposed) {
      return;
    }
    const e = wt(this.data, t);
    if (e === this.current) {
      return;
    }
    this.current = e;
    this.beatStart = performance.now();
    const s = this.data.beats[e];
    const r = new Set(s.focus);
    for (const a of this.views.values()) {
      a.target = r.has(a.node.id) ? 1 : 0.22;
    }
    this.renderHeld(e);
    this.launchPackets(e);
    this.aimCamera(s.focus);
  }
  select(t) {
    if (!this.disposed) {
      this.selected = t && this.views.has(t) ? t : null;
      for (const e of this.views.values()) {
        e.label.classList.toggle("on", e.node.id === this.selected);
      }
    }
  }
  onPick(t) {
    this.pickCbs.add(t);

    return () => this.pickCbs.delete(t);
  }
  onContextLost(t) {
    this.lostCbs.add(t);

    return () => this.lostCbs.delete(t);
  }
  resize() {
    if (this.disposed) {
      return;
    }
    const t = Math.max(1, this.host.clientWidth);
    const e = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(t, e, false);
    this.composer?.setSize(t, e);
    this.bloom?.resolution.set(t, e);
    this.camera.aspect = t / e;
    this.camera.updateProjectionMatrix();
  }
  debugInfo() {
    return {
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
      distance: this.camera.position.distanceTo(this.controls.target),
      quality: this.quality,
      disposed: this.disposed,
    };
  }
  medianFrameMs() {
    const t = [...this.frames].sort((e, s) => e - s);
    return t.length ? t[Math.floor(t.length / 2)] : 0;
  }
  dispose() {
    if (!this.disposed) {
      this.disposed = true;
      this.pickCbs.clear();
      this.lostCbs.clear();
      this.canvas.removeEventListener("pointerdown", this.onDown);
      this.canvas.removeEventListener("pointerup", this.onUp);
      this.canvas.removeEventListener("webglcontextlost", this.onLost);
      document.removeEventListener("visibilitychange", this.onVisibility);
      this.controls.dispose();
      cancelAnimationFrame(this.raf);
      this.clearPackets();

      this.scene.traverse((t) => {
        const e = t;
        e.geometry?.dispose();
        const s = Array.isArray(e.material)
          ? e.material
          : e.material
            ? [e.material]
            : [];
        for (const r of s) {
          for (const a of Object.values(r)) {
            if (a instanceof Texture) {
              a.dispose();
            }
          }
          r.dispose();
        }
      });

      this.packetGeo.dispose();
      this.haloGeo.dispose();
      this.envTex?.dispose();
      this.composer?.dispose();
      this.bloom?.dispose();
      this.renderer.forceContextLoss();
      this.renderer.dispose();
      this.canvas.remove();
      this.labels.remove();
    }
  }
  loop = (t) => {
    if (this.disposed) {
      return;
    }
    this.raf = requestAnimationFrame(this.loop);
    const e = this.lastFrame ? t - this.lastFrame : 16;
    this.lastFrame = t;
    this.frames.push(e);

    if (this.frames.length > 120) {
      this.frames.shift();
    }

    if (
      this.quality === "high" &&
      this.frames.length === 90 &&
      this.medianFrameMs() > 33
    ) {
      this.downgrade();
    }

    const s = t / 1000; /* 1e3 */
    const r = Math.min(1, (e / 1000) /* 1e3 */ * 3.5);
    for (const o of this.views.values()) {
      o.level += (o.target - o.level) * r;
      const h = o.node.id === this.selected ? 1 : 0;
      const d = 0.8 + 0.2 * Math.sin(s * 3 + o.node.x);
      for (const m of o.dev.panels) {
        m.emissiveIntensity = 0.25 + 1.2 * o.level * d + h * 0.6;
      }
      for (const m of o.dev.outlines) {
        m.opacity = 0.12 + 0.88 * o.level * d;
      }
      for (const m of o.dev.animated) {
        m.obj.visible = Math.sin(s * 6 + m.phase * 3) > -0.3;
      }
      o.group.position.y = o.level * 0.5;
      o.halo.material.opacity = 0.04 + 0.42 * o.level * d + h * 0.4;
    }
    if (this.cam) {
      const o = this.opts.reducedMotion
        ? 1
        : bt((t - this.cam.start) / this.cam.dur);
      this.camera.position.lerpVectors(this.cam.fromPos, this.cam.toPos, o);
      this.controls.target.lerpVectors(this.cam.fromT, this.cam.toT, o);

      if (o >= 1) {
        this.cam = null;
      }
    }
    this.controls.update();
    const a = t - this.beatStart;
    const c = new Map();
    for (const o of this.flying) {
      const h = this.opts.reducedMotion
        ? 1
        : Math.max(0, Math.min(1, (a - o.start) / o.dur));

      const d = this.opts.reducedMotion || (a >= o.start && h < 1);
      o.mesh.visible = d;
      o.mesh.position.copy(o.curve.getPoint(bt(h)));
      o.mesh.scale.setScalar(1 + 0.25 * Math.sin(s * 10));

      if (a >= o.start) {
        c.set([o.from, o.to].sort().join("|"), o.kind);
      }

      this.place(o.label, o.mesh.position, d || h >= 1);
      o.label.classList.toggle("done", h >= 1);
    }
    for (const o of this.edges.values()) {
      const h = c.get(o.key);
      o.mat.color.set(h ? this.data.kinds[h].color : "#64748b");
      o.mat.opacity = h ? 0.75 : 0.16;
    }
    for (const o of this.views.values()) {
      const h = new Vector3(
        o.group.position.x,
        o.top + 1.4 + o.group.position.y,
        o.group.position.z,
      );
      this.place(o.label, h, true);
      o.label.style.opacity = String(0.45 + 0.55 * o.level);
    }

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  };
  place(t, e, s) {
    const r = e.clone().project(this.camera);
    const a = s && r.z < 1 && Math.abs(r.x) < 1.2 && Math.abs(r.y) < 1.2;
    t.style.display = a ? "" : "none";

    if (!a) {
      return;
    }

    const c = this.host.clientWidth;
    const o = this.host.clientHeight;
    t.style.transform = `translate(-50%, -100%) translate(${(
      (r.x * 0.5 + 0.5) *
      c
    ).toFixed(1)}px, ${((-r.y * 0.5 + 0.5) * o).toFixed(1)}px)`;
  }
  renderHeld(t) {
    const e = kt(this.data, t);
    for (const s of this.views.values()) {
      s.badges.replaceChildren(
        ...(e.get(s.node.id) ?? []).map((r) => {
          const a = document.createElement("span");
          a.className = "x3d-badge";
          a.style.setProperty("--k", this.data.kinds[r.kind].color);
          a.textContent = r.label;
          return a;
        }),
      );
    }
  }
  clearPackets() {
    for (const t of this.flying) {
      this.scene.remove(t.mesh);
      t.mesh.material.dispose();
      for (const e of t.mesh.children) {
        e.material.dispose();
      }
      t.label.remove();
    }
    this.flying = [];
  }
  launchPackets(t) {
    this.clearPackets();
    const e = this.data.beats[t];
    const s = e.packets.length;
    if (!s) {
      return;
    }
    const r = Math.max(900, e.hold - 600) / s;
    e.packets.forEach((a, c) => {
      const o = this.edges.get([a.from, a.to].sort().join("|"));
      if (!o) {
        return;
      }
      const h = this.data.kinds[a.kind].color;

      const d = new Mesh(
        this.packetGeo,
        new MeshBasicMaterial({
          color: h,
          toneMapped: false,
        }),
      );

      const m = new Mesh(
        this.haloGeo,
        new MeshBasicMaterial({
          color: h,
          transparent: true,
          opacity: 0.35,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      );

      d.add(m);
      d.visible = false;
      this.scene.add(d);
      const g = document.createElement("div");
      g.className = "x3d-packet";
      g.style.setProperty("--k", h);
      g.dir = "auto";
      g.textContent = a.label;
      this.labels.append(g);

      this.flying.push({
        from: a.from,
        to: a.to,
        kind: a.kind,
        start: 300 + c * r,
        dur: Math.min(1500, r * 0.8),
        mesh: d,
        label: g,
        curve: o.curve(a.from),
      });
    });
  }
  aimCamera(t) {
    const e = t
      .map((d) => this.views.get(d))
      .filter((d) => !!d)
      .map((d) => d.group.position.clone().setY(2));
    if (!e.length) {
      return;
    }

    const s = e
      .reduce((d, m) => d.add(m), new Vector3())
      .multiplyScalar(1 / e.length);

    const r = Math.max(...e.map((d) => d.distanceTo(s)));

    const a = this.camera.aspect < 1.1;

    if (a) {
      s.lerp(new Vector3(0, 2, 0), 0.85);
    }

    const c = a
      ? 165
      : e.length >= this.views.size
        ? 120
        : Math.max(74, Math.min(116, 58 + r * 2.3));

    const o = this.camera.position
      .clone()
      .sub(this.controls.target)
      .normalize();

    if (a) {
      o.set(0.55, 1, 0.08).normalize();
    } else if (o.y < 0.6) {
      o.setY(0.6).normalize();
    }

    const h = s.clone().add(o.multiplyScalar(c));
    this.cam = {
      fromPos: this.camera.position.clone(),
      toPos: h,
      fromT: this.controls.target.clone(),
      toT: s,
      start: performance.now(),
      dur: 1200,
    };
  }
  onDown = (t) => {
    this.down = {
      x: t.clientX,
      y: t.clientY,
    };
  };
  onUp = (t) => {
    if (
      !this.down ||
      Math.hypot(t.clientX - this.down.x, t.clientY - this.down.y) >= 6
    ) {
      return;
    }
    this.down = null;
    const e = this.canvas.getBoundingClientRect();

    const s = new Vector2(
      ((t.clientX - e.left) / e.width) * 2 - 1,
      -((t.clientY - e.top) / e.height) * 2 + 1,
    );

    this.raycaster.setFromCamera(s, this.camera);
    const a =
      this.raycaster.intersectObjects(
        [...this.views.values()].map((c) => c.pick),
        false,
      )[0]?.object.userData.id ?? null;
    for (const c of this.pickCbs) {
      c(a);
    }
  };
  onLost = (t) => {
    if (!this.disposed) {
      t.preventDefault();
      cancelAnimationFrame(this.raf);
      for (const e of this.lostCbs) {
        e();
      }
    }
  };
  onVisibility = () => {
    if (!this.disposed) {
      cancelAnimationFrame(this.raf);

      document.visibilityState === "visible" &&
        ((this.lastFrame = 0), (this.raf = requestAnimationFrame(this.loop)));
    }
  };
  enableBloom() {
    const t = new EffectComposer(this.renderer);
    t.addPass(new RenderPass(this.scene, this.camera));

    this.bloom = new UnrealBloomPass(new Vector2(1024, 576), 0.8, 0.5, 0.25);

    t.addPass(this.bloom);
    t.addPass(new OutputPass());
    this.composer = t;
  }
  downgrade() {
    this.quality = "low";
    this.renderer.setPixelRatio(1);
    this.composer?.dispose();
    this.bloom?.dispose();
    this.composer = null;
    this.bloom = null;
    this.resize();
  }
  buildNode(t, e) {
    const s =
      t.device === "phone"
        ? this.buildPhone(t.color)
        : buildModel(t.device, t.color, e * 37 + 11);

    const s_group = s.group;
    s_group.rotation.y = -0.35;
    const a = new Group();
    a.add(s_group);
    a.position.set(t.x * ft, 0, t.z * ft);
    const c = new Mesh(
      new RingGeometry(3, 3.8, 64),
      new MeshBasicMaterial({
        color: t.color,
        transparent: true,
        opacity: 0.1,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
    c.rotation.x = -Math.PI / 2;
    c.position.y = 0.05;
    a.add(c);
    const h = new Box3().setFromObject(s_group).getSize(new Vector3());

    const d = new Mesh(
      new BoxGeometry(Math.max(h.x, 5), Math.max(h.y, 3), Math.max(h.z, 5)),
      new MeshBasicMaterial(),
    );

    d.position.y = h.y / 2;
    d.visible = false;
    d.userData.id = t.id;
    a.add(d);
    this.scene.add(a);
    const m = document.createElement("div");
    m.className = "x3d-label";
    m.style.setProperty("--c", t.color);
    const g = document.createElement("b");
    g.textContent = t.name;
    const S = document.createElement("small");
    S.textContent = t.sub;
    const E = document.createElement("div");
    E.className = "x3d-badges";
    m.append(g, S, E);
    this.labels.append(m);

    this.views.set(t.id, {
      node: t,
      group: a,
      dev: s,
      halo: c,
      pick: d,
      top: Math.max(s.top, h.y),
      level: 0.22,
      target: 0.22,
      label: m,
      badges: E,
    });
  }
  buildPhone(t) {
    const e = new Group();

    const s = new Mesh(
      new BoxGeometry(2.2, 0.28, 4.2),
      new MeshStandardMaterial({
        color: "#111827",
        metalness: 0.8,
        roughness: 0.3,
      }),
    );

    s.position.y = 1.4;
    s.rotation.x = -0.5;

    const r = new MeshStandardMaterial({
      color: "#0b1220",
      emissive: new Color(t),
      emissiveIntensity: 0.4,
    });

    const a = new Mesh(new PlaneGeometry(1.9, 3.8), r);
    a.rotation.x = -Math.PI / 2;
    a.position.y = 0.15;
    s.add(a);
    const c = new Mesh(
      new CylinderGeometry(0.9, 1.1, 0.4, 32),
      new MeshStandardMaterial({
        color: "#1f2937",
        metalness: 0.7,
        roughness: 0.4,
      }),
    );
    c.position.y = 0.2;
    e.add(s, c);
    const o = new LineBasicMaterial({
      color: t,
      transparent: true,
      opacity: 0.3,
    });
    s.add(new LineSegments(new EdgesGeometry(s.geometry), o));

    return {
      group: e,
      top: 3,
      panels: [r],
      outlines: [o],
      animated: [],
    };
  }
  buildEdge(t, e) {
    const s = this.views.get(t);
    const r = this.views.get(e);
    const a = s.group.position.clone().setY(1.6);
    const c = r.group.position.clone().setY(1.6);
    const o = a.clone().lerp(c, 0.5);
    o.y += 3 + a.distanceTo(c) * 0.12;
    const h = new QuadraticBezierCurve3(a, o, c);
    const d = new QuadraticBezierCurve3(c, o, a);

    const m = new MeshBasicMaterial({
      color: "#64748b",
      transparent: true,
      opacity: 0.16,
      toneMapped: false,
      depthWrite: false,
    });

    this.scene.add(new Mesh(new TubeGeometry(h, 48, 0.09, 8, false), m));
    const g = [t, e].sort().join("|");
    this.edges.set(g, {
      key: g,
      mat: m,
      curve: (S) => (S === t ? h : d),
    });
  }
  buildAngularMark() {
    const t = this.views.get("browser");
    if (!t) {
      return;
    }
    const e = 256;
    const s = document.createElement("canvas");
    s.width = e;
    s.height = e;
    const r = s.getContext("2d");
    if (!r) {
      return;
    }
    r.translate(3, 3);
    for (const o of je) {
      r.fillStyle = o.fill;
      r.fill(new Path2D(o.d));
    }
    const a = new CanvasTexture(s);
    a.colorSpace = SRGBColorSpace;
    const c = new Sprite(
      new SpriteMaterial({
        map: a,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    c.scale.setScalar(3.2);
    c.position.set(0, t.top + 5.6, 0);
    t.group.add(c);
  }
  buildFloor() {
    const t = new ShaderMaterial({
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
        "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: `
        varying vec3 vP; uniform vec3 uA; uniform vec3 uB;
        float grid(vec2 p, float s, float w){ vec2 g = abs(fract(p/s - 0.5) - 0.5) / fwidth(p/s); return 1.0 - min(min(g.x, g.y) / w, 1.0); }
        void main(){
          float d = length(vP.xy) / 70.0;
          float fade = smoothstep(1.0, 0.15, d);
          float g1 = grid(vP.xy, 2.0, 1.0) * 0.05;
          float g2 = grid(vP.xy, 10.0, 1.4) * 0.14;
          vec3 col = mix(uA, uB, smoothstep(-40.0, 40.0, vP.x)) * (g1 + g2);
          col += vec3(0.02, 0.05, 0.10) * (1.0 - d);
          gl_FragColor = vec4(col, (g1 + g2 + 0.35) * fade);
        }`,
    });

    const e = new Mesh(new PlaneGeometry(150, 150), t);
    e.rotation.x = -Math.PI / 2;
    this.scene.add(e);
  }
}
function De() {
  try {
    const i = document.createElement("canvas");
    const t = i.getContext("webgl2") ?? i.getContext("webgl");
    return t
      ? (t.getExtension("WEBGL_lose_context")?.loseContext(), true)
      : false;
  } catch {
    return false;
  }
}
const k = login3d;
const k_beats = k.beats;

const I = new Map(k.nodes.map((i) => [i.id, i]));

const Ce = new Map(k.stops.map((i) => [i.id, i]));

let U = false;
const gt = new Set();

const J = (i, t) => {
  if (!gt.has(i)) {
    gt.add(i);
    console.warn(`[explorer] ${i}`, t ?? "");
  }
};

const Oe = () =>
  matchMedia("(pointer: coarse)").matches ||
  Math.min(innerWidth, innerHeight) < 700 ||
  (navigator.hardwareConcurrency ?? 8) <= 4
    ? "low"
    : "high";

const Ae = [
  ["typ", "at+jwt"],
  ["alg", "RS256"],
  ["kid", "example-key"],
];

const Le = [
  ["iss", '"https://identity.example.invalid"', false],
  ["sub", '"user-001"', true],
  ["aud", '["moaza.identity", "moaza.assets", …]', false],
  ["client_id", '"moaza-bff"', false],
  ["token_use", '"user"', false],
  ["tenant_id", '"tenant-001"', true],
  ["sid", '"session-001"', true],
  ["auth_time", "1799999900", false],
  ["amr", '["otp", "sms"]', false],
  ["authorization_version", "7", false],
  ["entitlements", '["assets.read", "assets.update"]', true],
  ["exp / iat", "1800000600 / 1800000000", false],
];

function Explorer3D() {
  const IRef = React.useRef(null);
  const TRef = React.useRef(null);
  const [e, setE] = React.useState(0);
  const [r, setR] = React.useState(null);
  const [c, setC] = React.useState(false);
  const [h, setH] = React.useState(U);

  const [m, setM] = React.useState(() => (De() ? "3d" : "text"));

  const [S, setS] = React.useState(
    m === "text"
      ? "התצוגה התלת־ממדית לא נתמכת בדפדפן הזה. הנה כל התהליך כטקסט."
      : null,
  );

  const [$, set$] = React.useState(null);
  const tt = location.hash.includes("?fps");
  const BRef = React.useRef(false);
  const JRef = React.useRef(-1);
  const NRef = React.useRef(0);
  const ZRef = React.useRef(null);
  const RRef = React.useRef(false);
  const GRef = React.useRef(false);
  RRef.current = c;

  React.useEffect(() => {
    document.title = "הדמיה 3D: Login באמצעות OTP · טכנולוגיה בגובה העיניים";
  }, []);

  React.useEffect(() => {
    if (m !== "3d" || !IRef.current) {
      return;
    }
    let l;
    try {
      l = new Me(IRef.current, k, {
        quality: Oe(),
        reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    } catch (K) {
      J("fallback-shown", K);
      setM("text");
      setS("התצוגה התלת־ממדית לא נתמכת בדפדפן הזה. הנה כל התהליך כטקסט.");
      return;
    }
    TRef.current = l;

    if (location.hostname === "localhost") {
      window.__x3d = l;
    }

    const p = l.onPick((K) => setR(K));

    const y = l.onContextLost(() => {
      J("context-lost");
      setM("text");
      setS("התצוגה התלת־ממדית הופסקה על ידי הדפדפן. הנה כל התהליך כטקסט.");
    });

    const O = new ResizeObserver(() => l.resize());

    O.observe(IRef.current);
    const Pt = tt
      ? window.setInterval(
          () =>
            set$(Math.round(1000 /* 1e3 */ / Math.max(1, l.medianFrameMs()))),
          500,
        )
      : 0;
    return () => {
      clearInterval(Pt);
      O.disconnect();
      p();
      y();
      l.dispose();
      TRef.current = null;
    };
  }, [m, tt]);

  const F = React.useCallback(() => {
    clearTimeout(NRef.current);
    const Z_current = ZRef.current;

    if (Z_current) {
      Z_current.onended = null;
      Z_current.onerror = null;
      Z_current.pause();
      Z_current.removeAttribute("src");
    }

    ZRef.current = null;
  }, []);

  const W = React.useCallback((l) => {
    if (JRef.current === l && RRef.current) {
      if (l >= k_beats.length - 1) {
        setC(false);
      } else {
        setE(l + 1);
      }
    }
  }, []);

  const Y = React.useCallback(
    (l) => {
      if (JRef.current === l && RRef.current) {
        clearTimeout(NRef.current);
        NRef.current = window.setTimeout(() => W(l), k_beats[l].hold);
      }
    },
    [W],
  );

  const M = React.useCallback(
    (l) => {
      F();
      JRef.current = l;

      if (!!BRef.current) {
        if (U) {
          Y(l);
        } else {
          const p = new Audio(k_beats[l].audio);
          ZRef.current = p;

          p.onended = () => {
            if (JRef.current === l) {
              NRef.current = window.setTimeout(() => W(l), 500);
            }
          };

          p.onerror = () => {
            if (JRef.current === l) {
              J("audio-failed", k_beats[l].audio);
              Y(l);
            }
          };

          p.play().catch((y) => {
            if (
              JRef.current === l &&
              (y instanceof DOMException || y.name !== "AbortError")
            ) {
              J("audio-failed", y);
              Y(l);
            }
          });
        }
      }
    },
    [F, W, Y],
  );

  React.useEffect(() => {
    TRef.current?.setBeat(e);
    M(e);
  }, [e, M, m]);

  React.useEffect(() => {
    if (c) {
      M(e);
    } else {
      clearTimeout(NRef.current);
    }
  }, [c]);

  React.useEffect(() => {
    TRef.current?.select(r);
  }, [r, m]);

  React.useEffect(() => {
    const l = () => {
      if (document.visibilityState === "hidden") {
        GRef.current = RRef.current;
        F();
        RRef.current && setC(false);
      } else if (GRef.current) {
        GRef.current = false;
        setC(true);
      }
    };
    document.addEventListener("visibilitychange", l);

    return () => {
      document.removeEventListener("visibilitychange", l);
      F();
    };
  }, [F]);

  const D = React.useCallback(
    (l) => {
      BRef.current = true;
      const p = Math.max(0, Math.min(k_beats.length - 1, l));
      setE((y) => {
        if (y === p) {
          queueMicrotask(() => M(p));
        }

        return p;
      });
    },
    [M],
  );

  const et = () => {
    BRef.current = true;

    if (!c && e >= k_beats.length - 1) {
      setE(0);
    }

    setC((l) => !l);
  };

  const Tt = () => {
    BRef.current = true;
    U = !U;
    setH(U);
    M(e);
  };

  React.useEffect(() => {
    const l = (p) => {
      const y = p.target.tagName;

      if (y !== "INPUT" && y !== "TEXTAREA") {
        if (p.key === "ArrowLeft") {
          p.preventDefault();
          D(e + 1);
        } else if (p.key === "ArrowRight") {
          p.preventDefault();
          D(e - 1);
        } else if (p.key === "Escape") {
          setR(null);
        } else if (p.key === " " && y !== "BUTTON") {
          p.preventDefault();
          et();
        }
      }
    };
    window.addEventListener("keydown", l);

    return () => window.removeEventListener("keydown", l);
  });
  const k_beats_e = k_beats[e];
  const st = Ce.get(k_beats_e.stop);
  const it = kt(k, e);
  const T = r ? I.get(r) : undefined;
  return (
    <div className="x3d-page">
      <header className="container x3d-head">
        <p className="sol-eyebrow">
          טיוטת הצעה · IdentityService V2, פרקים 6–7 · לארכיטקטים
        </p>
        <h1>Login באמצעות OTP, בתלת־ממד</h1>
        <p className="x3d-lead">
          {
            'לחצו "נגן" כדי לעבור על התהליך עם קריינות, או סובבו את הבמה ולחצו על רכיב כדי לראות מה הוא מחזיק עכשיו. מעדיפים לצפות? '
          }
          <a href={routes.film}>לסרטון</a>.
        </p>
      </header>
      {S && (
        <p className="container x3d-notice" role="status">
          {S}
        </p>
      )}
      {m === "3d" && (
        <section className="x3d-stage-wrap" aria-label="במת ההדמיה">
          <div ref={IRef} className="x3d-stage" />
          <div className="x3d-hud-top">
            <span className="x3d-chip">{st?.chip}</span>
            <strong>{st?.title}</strong>
          </div>
          <ul className="x3d-legend" aria-label="מקרא">
            {Object.entries(k.kinds).map(([l, p]) => (
              <li
                style={{
                  "--k": p.color,
                }}
                key={l}
              >
                {p.name}
              </li>
            ))}
          </ul>
          {k_beats_e.stop === "jwt" && <_t />}
          {T && (
            <aside
              className="x3d-panel"
              aria-label={`פרטי ${T.name}`}
              style={{
                "--c": T.color,
              }}
            >
              <button
                type="button"
                className="x3d-close"
                onClick={() => setR(null)}
                aria-label="סגירה"
              >
                ✕
              </button>
              <h2>{T.name}</h2>
              <p className="x3d-sub">{T.sub}</p>
              <h3>מחזיק עכשיו</h3>
              <Yt items={it.get(T.id) ?? []} />
              <h3>תפקיד</h3>
              <ul>
                {T.does.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <h3>מדבר עם</h3>
              <p className="x3d-tags">
                {ut(k, T.id).map((l) => (
                  <button type="button" onClick={() => setR(l)} key={l}>
                    {I.get(l)?.name}
                  </button>
                ))}
              </p>
              <p className="x3d-ref">
                {"מקור: "}
                {T.ref}
              </p>
            </aside>
          )}
          {$ !== null && (
            <span className="x3d-fps">
              {$}
              {" fps"}
            </span>
          )}
        </section>
      )}
      <section className="container x3d-dock" aria-label="מעבר בין השלבים">
        <p className="x3d-caption" aria-live="polite">
          {k_beats_e.text}
        </p>
        <div className="x3d-controls">
          <button
            type="button"
            className="x3d-btn"
            onClick={() => D(e - 1)}
            disabled={e === 0}
            aria-label="הקודם"
          >
            →
          </button>
          <button
            type="button"
            className="x3d-btn x3d-play"
            onClick={et}
            aria-pressed={c}
          >
            {c ? "השהיה" : "נגן"}
          </button>
          <button
            type="button"
            className="x3d-btn"
            onClick={() => D(e + 1)}
            disabled={e === k_beats.length - 1}
            aria-label="הבא"
          >
            ←
          </button>
          <button
            type="button"
            className="x3d-btn"
            onClick={Tt}
            aria-pressed={h}
            aria-label={h ? "הפעלת קריינות" : "השתקת קריינות"}
          >
            {h ? "🔇" : "🔊"}
          </button>
          <span className="x3d-count">
            {e + 1}
            {" / "}
            {k_beats.length}
          </span>
        </div>
        <nav className="x3d-chips" aria-label="שלבים">
          {k.stops.map((l) => (
            <button
              type="button"
              className={l.id === k_beats_e.stop ? "on" : ""}
              aria-current={l.id === k_beats_e.stop ? "step" : undefined}
              onClick={() => D(Ee(k, l.id))}
              key={l.id}
            >
              {l.title}
            </button>
          ))}
        </nav>
      </section>
      {m === "text" && k_beats_e.stop === "jwt" && (
        <div className="container">
          <_t flat />
        </div>
      )}
      <section className="container x3d-text" aria-label="כל התהליך כטקסט">
        <details open={m === "text"}>
          <summary>כל התהליך כטקסט: שלבים ורכיבים</summary>
          <ol className="x3d-steps">
            {k.stops.map((l) => (
              <li key={l.id}>
                <h3>
                  {l.chip}
                  {" · "}
                  {l.title}
                </h3>
                <ul>
                  {k_beats.map((p, y) =>
                    p.stop === l.id ? (
                      <li key={p.id}>
                        <button
                          type="button"
                          className={y === e ? "on" : ""}
                          onClick={() => D(y)}
                        >
                          {p.text}
                        </button>
                        {p.packets.length > 0 && (
                          <span className="x3d-flow" dir="ltr">
                            {p.packets
                              .map(
                                (O) =>
                                  `${I.get(O.from)?.name} → ${
                                    I.get(O.to)?.name
                                  }: ${O.label}`,
                              )
                              .join(" · ")}
                          </span>
                        )}
                      </li>
                    ) : null,
                  )}
                </ul>
              </li>
            ))}
          </ol>
          <h3>הרכיבים, ומה כל אחד מחזיק בשלב הנוכחי</h3>
          <table className="x3d-table">
            <thead>
              <tr>
                <th>רכיב</th>
                <th>תפקיד</th>
                <th>מחזיק עכשיו</th>
                <th>מדבר עם</th>
              </tr>
            </thead>
            <tbody>
              {k.nodes.map((l) => (
                <tr key={l.id}>
                  <th scope="row">{l.name}</th>
                  <td>{l.does.join(" · ")}</td>
                  <td>
                    <Yt items={it.get(l.id) ?? []} />
                  </td>
                  <td>
                    {ut(k, l.id)
                      .map((p) => I.get(p)?.name)
                      .join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <p className="x3d-credit">
          סמל Angular: ‏Google, ברישיון CC BY 4.0. הקריינות והתוכן משותפים
          לסרטון. דוגמאות ה־Token סינתטיות.
        </p>
      </section>
    </div>
  );
}
function Yt({ items }) {
  return items.length ? (
    <p className="x3d-tags">
      {items.map((t) => (
        <span
          className="x3d-badge"
          style={{
            "--k": k.kinds[t.kind].color,
          }}
          key={t.label}
        >
          {t.label}
        </span>
      ))}
    </p>
  ) : (
    <p className="x3d-none">כלום, בשלב הזה</p>
  );
}
function _t({ flat = false }) {
  return (
    <div className={`x3d-jwt${flat ? " flat" : ""}`} aria-label="מבנה User JWT">
      <div className="x3d-jwt-parts" dir="ltr">
        <section>
          <h4>Header</h4>
          {Ae.map(([t, e]) => (
            <code key={t}>
              "{t}": "{e}"
            </code>
          ))}
        </section>
        <section>
          <h4>Payload · User JWT</h4>
          {Le.map(([t, e, s]) => (
            <code className={s ? "key" : ""} key={t}>
              "{t}
              {'": '}
              {e}
            </code>
          ))}
        </section>
        <section>
          <h4>Signature</h4>
          <code dir="rtl">אלגוריתם אסימטרי · מפתח מהימן לפי kid</code>
        </section>
      </div>
      <div className="x3d-jwt-out">
        <h4>לא נכנס ל־JWT</h4>
        <p className="x3d-tags">
          {["roles", "OTP", "פרטי קשר"].map((t) => (
            <s key={t}>{t}</s>
          ))}
        </p>
        <p className="x3d-small">
          נשלח מה־BFF ל־Backend בכותרת X-User-Token, לצד Service JWT
          ב־Authorization: Bearer. הדפדפן לא רואה אותו.
        </p>
      </div>
    </div>
  );
}
export default Explorer3D;
