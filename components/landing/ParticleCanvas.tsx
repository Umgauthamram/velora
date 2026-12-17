"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
} from "./particle-shaders.ts";

const PALETTE = [
  new THREE.Color("#00B0AB"), // Tiffany Blue
  new THREE.Color("#00827C"), // Bioluminescent teal
  new THREE.Color("#5EDAD5"), // Pale cyan
  new THREE.Color("#EDFFFE"), // Liquid Mist
  new THREE.Color("#FFFFFF"), // Crisp highlight
];

function getParticleCount(): number {
  if (typeof window === "undefined") return 12000;
  const w = window.innerWidth;
  if (w >= 1280) return 28000;
  if (w >= 768) return 14000;
  return 6000;
}

function sampleSpherePoint(index: number, total: number, radius: number) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const y = 1 - (index / Math.max(1, total - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = goldenAngle * index;
  const layer = 0.9 + (index % 7) * 0.025;
  return [
    Math.cos(theta) * r * radius * layer,
    y * radius * layer,
    Math.sin(theta) * r * radius * layer,
  ] as const;
}

function sampleLogoVPoint(index: number) {
  // Geometric V with two angular wings in 3D space
  const leftWing = index % 2 === 0;
  const t = ((index * 0.61803398875) % 1);
  const spread = (((index * 0.38196601125) % 1) - 0.5) * 0.34;
  const zDepth = (((index * 0.754877666) % 1) - 0.5) * 0.38;

  if (leftWing) {
    const x = -1.25 * (1 - t) + spread;
    const y = 1.25 * (1 - t) - 0.85 * t;
    return [x, y, zDepth] as const;
  }

  const x = 1.25 * (1 - t) + spread;
  const y = 1.25 * (1 - t) - 0.85 * t;
  return [x, y, zDepth] as const;
}

export function ParticleCanvas({
  mode,
  paused = false,
  className = "",
}: {
  mode: "sphere" | "logoV";
  paused?: boolean;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWebglFailed(true);
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.z = mode === "sphere" ? 4.3 : 3.9;

    const count = getParticleCount();
    const scatter = new Float32Array(count * 3);
    const target = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const [tx, ty, tz] =
        mode === "sphere"
          ? sampleSpherePoint(i, count, 1.48)
          : sampleLogoVPoint(i);

      target[i3] = tx;
      target[i3 + 1] = ty;
      target[i3 + 2] = tz;

      const sAngle = i * 2.39996;
      const sRad = 2.4 + ((i * 0.13) % 2.2);
      scatter[i3] = Math.cos(sAngle) * sRad;
      scatter[i3 + 1] = Math.sin(sAngle * 1.3) * sRad * 0.75;
      scatter[i3 + 2] = ((i % 29) / 29 - 0.5) * 3.0;

      sizes[i] = 1.4 + ((i * 17) % 10) * 0.18;
      seeds[i] = (i % 97) / 97;

      const col = PALETTE[i % PALETTE.length];
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(target, 3));
    geometry.setAttribute("aScatterPos", new THREE.BufferAttribute(scatter, 3));
    geometry.setAttribute("aTargetPos", new THREE.BufferAttribute(target, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uTime: { value: 0 },
      uFormProgress: { value: reducedMotion ? 1 : 0 },
      uScrollProgress: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: pixelRatio },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let rafId = 0;
    let isVisible = true;
    const pointerTarget = new THREE.Vector2(0, 0);
    const startTime = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerTarget.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      pointerTarget.set(0, 0);
    };

    const handleScroll = () => {
      if (mode !== "sphere") return;
      const ratio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 0.9));
      uniforms.uScrollProgress.value = ratio;
    };

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden || !isVisible) return;

      const elapsed = (now - startTime) / 1000;
      if (!reducedMotion && !pausedRef.current) {
        uniforms.uTime.value = elapsed;
        uniforms.uFormProgress.value = Math.min(1, elapsed / 2.1);
        points.rotation.y = elapsed * (mode === "sphere" ? 0.1 : 0.05);
      } else {
        uniforms.uFormProgress.value = 1;
      }

      uniforms.uPointer.value.lerp(pointerTarget, 0.05);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mode, reducedMotion]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center ${className}`}
      >
        <div className="w-64 h-64 rounded-full border border-[#00B0AB]/35 bg-[#003734]/40" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
