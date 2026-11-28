import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/*
 * Gelembung sabun dengan shader sendiri:
 * - bagian tengah hampir transparan (latar tetap terlihat),
 * - tepi berkilau pelangi (efek "thin film" seperti lapisan sabun),
 * - dua titik pantulan cahaya putih,
 * - permukaan sedikit bergelombang supaya terasa hidup.
 */
const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 p = position;
    float wobble = sin(p.y * 3.0 + uTime * 0.9) * 0.012 + sin(p.x * 4.0 - uTime * 0.7) * 0.01;
    p += normal * wobble;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    float facing = max(dot(n, v), 0.0);
    float fresnel = pow(1.0 - facing, 2.4);

    // Warna pelangi yang bergeser sesuai sudut pandang & waktu (meniru lapisan sabun).
    float phase = (1.0 - facing) * 1.7 + n.x * 0.35 - n.y * 0.25 + uTime * 0.04;
    vec3 film = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + phase));
    vec3 rim = mix(vec3(1.0), film, 0.8);

    // Pantulan cahaya (highlight) tajam di kiri-atas & kecil di kanan-bawah.
    vec3 r = reflect(-v, n);
    float spec1 = pow(max(dot(r, normalize(vec3(-0.45, 0.6, 0.65))), 0.0), 60.0);
    float spec2 = pow(max(dot(r, normalize(vec3(0.55, -0.4, 0.7))), 0.0), 120.0) * 0.6;
    float spec = spec1 + spec2;

    vec3 color = rim * fresnel * 1.5 + vec3(spec);
    float alpha = clamp(fresnel * 1.15 + spec + 0.04, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

// Easing "back-out": melewati target sedikit lalu kembali — memberi kesan "pop".
const easeOutBack = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const FLOAT_SPEED = 1.1; // kecepatan naik-turun
const FLOAT_HEIGHT = 0.16; // jarak naik-turun
const POP_IN_SECONDS = 1.1; // durasi muncul pertama kali

function Bubble() {
  const ref = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    const bubble = ref.current;

    // 1) Muncul dengan efek "pop" (membesar dari 0, sedikit kebablasan, lalu pas).
    const intro = Math.min(t / POP_IN_SECONDS, 1);
    const popIn = easeOutBack(intro);

    // 2) Mengambang naik-turun dengan halus (gelombang sinus).
    const wave = Math.sin(t * FLOAT_SPEED);
    bubble.position.y = wave * FLOAT_HEIGHT;

    // 3) Sedikit memipih di titik bawah & memanjang saat naik — seperti gelembung sungguhan.
    const squash = -wave * 0.035; // wave = -1 (bawah) → melebar & pendek; wave = 1 (atas) → ramping
    const pulse = 1 + Math.sin(t * FLOAT_SPEED * 2) * 0.015;
    bubble.scale.set(popIn * (1 + squash) * pulse, popIn * (1 - squash) * pulse, popIn * pulse);

    bubble.rotation.y += delta * 0.15;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 128, 128]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}

export default function GlassBubble({ active = true, onReady }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      onCreated={() => requestAnimationFrame(() => onReady?.())}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 4.1], fov: 38 }}
      gl={{ alpha: true, antialias: true }}
    >
      <Bubble />
    </Canvas>
  );
}
