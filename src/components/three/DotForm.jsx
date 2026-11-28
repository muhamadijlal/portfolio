import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useTheme } from "@/hooks/useTheme";

/*
 * Ilustrasi 3D abstrak dari barisan titik terang.
 * Posisi tiap titik dihitung di GPU (vertex shader) dari koordinat (baris, kolom),
 * lalu digerakkan dengan gelombang sinus supaya bentuknya terasa organik dan "bernapas".
 *
 * shape = "blob" -> gumpalan organik (titik tersusun per garis lintang)
 * shape = "wave"    -> pita bergelombang yang terpilin
 * shape = "terrain" -> bidang bergelombang seperti permukaan air / peta kontur, dilihat miring
 */
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uShape;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec2 uFade; // jarak kamera: titik mulai redup (x) → hilang (y)
  attribute vec2 aGrid;
  varying float vBright;

  vec3 blob(vec2 g, float t) {
    float theta = g.x * 3.14159;
    float phi = g.y * 6.28318;
    vec3 d = vec3(sin(theta) * cos(phi), cos(theta), sin(theta) * sin(phi));
    float n = sin(d.x * 3.0 + t * 0.8) * cos(d.y * 2.5 - t * 0.6) * 0.22
            + sin(d.z * 4.0 + d.y * 2.0 + t * 1.1) * 0.12;
    return d * (1.0 + n) * vec3(1.15, 0.92, 1.0);
  }

  vec3 wave(vec2 g, float t) {
    float x = (g.y - 0.5) * 5.4;
    float u = (g.x - 0.5) * 1.7;
    float twist = x * 0.85 + t * 0.35;
    float y = sin(x * 1.25 + t * 0.7) * 0.45 + u * cos(twist);
    float z = cos(x * 0.8 - t * 0.5) * 0.45 + u * sin(twist);
    return vec3(x, y, z);
  }

  // Beberapa gelombang sinus dengan arah & kecepatan berbeda ditumpuk → permukaan terasa alami.
  vec3 terrain(vec2 g, float t) {
    float x = (g.y - 0.5) * 18.0;
    float z = (g.x - 0.5) * 4.6;
    float y = sin(x * 0.55 + t * 0.45) * 0.34
            + sin(z * 1.15 - t * 0.35) * 0.22
            + sin((x + z) * 0.85 + t * 0.30) * 0.16
            + sin(x * 1.70 - z * 0.90 + t * 0.60) * 0.07;
    return vec3(x, y, z);
  }

  void main() {
    vec3 p = uShape < 0.5 ? blob(aGrid, uTime) : uShape < 1.5 ? wave(aGrid, uTime) : terrain(aGrid, uTime);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float depth = -mv.z;
    // Titik di puncak gelombang / sisi depan lebih terang, yang jauh meredup.
    float crest = uShape < 0.5 ? clamp((length(p) - 0.8) * 1.6, 0.0, 1.0)
                : uShape < 1.5 ? smoothstep(-0.6, 0.7, p.y)
                : smoothstep(-0.55, 0.6, p.y);
    vBright = (0.3 + 0.7 * crest) * smoothstep(uFade.y, uFade.x, depth);
    gl_PointSize = uSize * uPixelRatio * (3.2 / depth);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vBright;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.05, d) * vBright;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const PRESETS = {
  blob: { id: 0, rows: 70, cols: 160, size: 2.4, camera: 4.2, fade: [2.2, 7.5], tilt: 0, spin: 0.18 },
  wave: { id: 1, rows: 52, cols: 260, size: 2.9, camera: 4.4, fade: [2.2, 7.5], tilt: -0.35, spin: 0.05 },
  terrain: { id: 2, rows: 60, cols: 240, size: 2.3, camera: 5.2, fade: [3.4, 8.6], tilt: 0.42, spin: 0 },
};

function Points({ shape, isLight }) {
  const preset = PRESETS[shape];
  const group = useRef();
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const count = preset.rows * preset.cols;
    const grid = new Float32Array(count * 2);
    let i = 0;
    for (let r = 0; r < preset.rows; r += 1) {
      for (let c = 0; c < preset.cols; c += 1) {
        grid[i++] = r / (preset.rows - 1);
        grid[i++] = c / (preset.cols - (shape === "blob" ? 0 : 1));
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geo.setAttribute("aGrid", new THREE.BufferAttribute(grid, 2));
    return geo;
  }, [preset, shape]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShape: { value: preset.id },
      uFade: { value: new THREE.Vector2(...preset.fade) },
      uSize: { value: preset.size },
      uPixelRatio: { value: dpr },
      uColor: { value: new THREE.Color("#ffffff") },
    }),
    [shape, preset, dpr],
  );

  // Dark: titik putih yang "menyala" (additive). Light: titik gelap biasa (additive tak terlihat di latar terang).
  uniforms.uColor.value.set(isLight ? "#1a1a1a" : "#ffffff");

  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    // Berputar pelan dengan sendirinya (tidak mengikuti kursor). Terrain diam, hanya permukaannya yang bergelombang.
    group.current.rotation.y += delta * preset.spin;
  });

  return (
    <group ref={group} rotation-x={preset.tilt}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          key={isLight ? "light" : "dark"}
        />
      </points>
    </group>
  );
}

/**
 * @param {{ shape?: string, active?: boolean, onReady?: () => void }} props
 * active  = false → animasi dijeda (saat di luar layar) tanpa membongkar canvas.
 * onReady = dipanggil setelah canvas siap, untuk efek fade-in.
 */
export default function DotForm({ shape = "blob", active = true, onReady }) {
  const { theme } = useTheme();
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      onCreated={() => requestAnimationFrame(() => onReady?.())}
      dpr={[1, 2]}
      camera={{ position: [0, 0, PRESETS[shape].camera], fov: 40 }}
      gl={{ alpha: true, antialias: true }}
    >
      <Points shape={shape} isLight={theme === "light"} />
    </Canvas>
  );
}
