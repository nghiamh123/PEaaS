"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * A small, slowly rotating 3D icosahedron with wireframe glow.
 * Rendered with raw Three.js (no R3F) to stay lightweight in auth pages.
 */
export function AuthOrb() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = mount.clientWidth;
    const h = mount.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.z = 3.5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Core geometry — icosahedron
    const geo = new THREE.IcosahedronGeometry(1, 1);

    // Solid mesh with very low opacity for depth
    const solidMat = new THREE.MeshPhongMaterial({
      color: 0x0a0a18,
      transparent: true,
      opacity: 0.6,
      shininess: 120,
    });
    const solidMesh = new THREE.Mesh(geo, solidMat);
    scene.add(solidMesh);

    // Wireframe overlay — cyan glow
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    });
    const wireMesh = new THREE.Mesh(geo, wireMat);
    wireMesh.scale.setScalar(1.01);
    scene.add(wireMesh);

    // Outer glow billboard
    const glowGeo = new THREE.SphereGeometry(1.6, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.04,
      side: THREE.BackSide,
    });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    scene.add(glowMesh);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);
    const point1 = new THREE.PointLight(0x00d4ff, 4, 10);
    point1.position.set(3, 3, 3);
    scene.add(point1);
    const point2 = new THREE.PointLight(0x7c3aed, 3, 10);
    point2.position.set(-3, -2, -2);
    scene.add(point2);

    // Animation
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      solidMesh.rotation.x = t * 0.12;
      solidMesh.rotation.y = t * 0.18;
      wireMesh.rotation.x = t * 0.12;
      wireMesh.rotation.y = t * 0.18;
      glowMesh.rotation.y = t * 0.06;
      glowMesh.scale.setScalar(1 + Math.sin(t * 0.8) * 0.05);
      // Subtle glow pulse
      glowMat.opacity = 0.04 + Math.sin(t * 1.2) * 0.02;
      wireMat.opacity = 0.4 + Math.sin(t * 0.9) * 0.15;

      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    />
  );
}
