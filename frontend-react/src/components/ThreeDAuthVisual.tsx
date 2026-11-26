import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ThreeDAuthVisual: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene, Camera & WebGL Renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    // Position camera at an angle looking down at the wave
    camera.position.set(0, 6, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Create a circular glowing texture for high-quality round particles
    const createCircleTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(16, 16, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      return new THREE.CanvasTexture(canvas);
    };

    const particleTexture = createCircleTexture();

    // 2. Wave Grid Parameters
    const columns = 55;
    const rows = 55;
    const totalParticles = columns * rows;
    const spacing = 0.35;

    const positions = new Float32Array(totalParticles * 3);
    const colors = new Float32Array(totalParticles * 3);

    // Initialize positions and colors
    let index = 0;
    const color1 = new THREE.Color('#6366f1'); // Indigo/Purple
    const color2 = new THREE.Color('#22d3ee'); // Cyan
    const tempColor = new THREE.Color();

    for (let x = 0; x < columns; x++) {
      for (let z = 0; z < rows; z++) {
        // Center the wave grid
        const posX = (x - columns / 2) * spacing;
        const posZ = (z - rows / 2) * spacing;

        positions[index * 3] = posX;
        positions[index * 3 + 1] = 0; // Y starts at 0, updated in anim
        positions[index * 3 + 2] = posZ;

        // Gradient color based on position
        const ratio = (x + z) / (columns + rows);
        tempColor.copy(color1).lerp(color2, ratio);

        colors[index * 3] = tempColor.r;
        colors[index * 3 + 1] = tempColor.g;
        colors[index * 3 + 2] = tempColor.b;

        index++;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom Points Material with Glow Texture
    const material = new THREE.PointsMaterial({
      size: 0.16,
      map: particleTexture,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const wavePoints = new THREE.Points(geometry, material);
    scene.add(wavePoints);

    // Subtle background glowing lights to enhance mood
    const pointLight1 = new THREE.PointLight(0x6366f1, 5, 20);
    pointLight1.position.set(5, 2, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x22d3ee, 5, 20);
    pointLight2.position.set(-5, 2, -5);
    scene.add(pointLight2);

    // Track mouse coordinates for wave interaction
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      // Normalize mouse positions to -1 to +1
      targetMouseX = ((e.clientX - rect.left) / width) * 2 - 1;
      targetMouseY = -((e.clientY - rect.top) / height) * 2 + 1;
    };

    container.addEventListener('mousemove', handleMouseMove);

    // 3. Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      const positionsArray = posAttr.array as Float32Array;

      // Smoothly interpolate mouse movement
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      let idx = 0;
      for (let x = 0; x < columns; x++) {
        for (let z = 0; z < rows; z++) {
          const posX = (x - columns / 2) * spacing;
          const posZ = (z - rows / 2) * spacing;

          // Double sine wave equation for natural organic movement
          let y = Math.sin(posX * 0.4 + elapsed * 1.5) * 0.5 + 
                  Math.cos(posZ * 0.4 + elapsed * 1.2) * 0.5;

          // Calculate distance from mouse pointer mapped onto wave plane
          // mouseX/Y are -1 to 1, we scale to match the 3D bounds
          const mouseWorldX = mouseX * 8;
          const mouseWorldZ = -mouseY * 8;
          const dist = Math.sqrt(Math.pow(posX - mouseWorldX, 2) + Math.pow(posZ - mouseWorldZ, 2));

          // If mouse is close, generate localized ripple effect
          if (dist < 4.0) {
            const rippleForce = (4.0 - dist) / 4.0; // 0 to 1
            y += Math.sin(dist * 2.0 - elapsed * 5.0) * 0.4 * rippleForce;
          }

          positionsArray[idx * 3 + 1] = y;
          idx++;
        }
      }

      // Flag geometry update to GPU
      posAttr.needsUpdate = true;

      // Gentle overall scene rotation (drift, not rotation/spin)
      wavePoints.rotation.y = elapsed * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    // 4. Resize Handler
    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        minHeight: '350px'
      }}
    />
  );
};

export default ThreeDAuthVisual;
