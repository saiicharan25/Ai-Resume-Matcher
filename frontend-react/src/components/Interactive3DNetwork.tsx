import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const Interactive3DNetwork: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050816, 0.0015);

    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 1000);
    camera.position.z = 250;

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 3. Create Particle Nodes
    const particleCount = 70;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities: THREE.Vector3[] = [];
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color('#6366f1'); // Indigo
    const color2 = new THREE.Color('#22d3ee'); // Cyan
    const color3 = new THREE.Color('#a855f7'); // Violet

    for (let i = 0; i < particleCount; i++) {
      // Random position in a box
      positions[i * 3] = (Math.random() - 0.5) * 400;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 400;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 400;

      // Random slow velocity
      velocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.3,
          (Math.random() - 0.5) * 0.3,
          (Math.random() - 0.5) * 0.3
        )
      );

      // Assign random color gradient
      const rand = Math.random();
      const mixedColor = rand < 0.33 ? color1 : rand < 0.66 ? color2 : color3;
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Texture (Circle)
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      size: 6,
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 4. Line Connections between close nodes
    const maxConnections = 120;
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending
    });
    
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(maxConnections * 2 * 3);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    // 5. Mouse Interaction
    const mouse = new THREE.Vector2(0, 0);
    const targetMouse = new THREE.Vector2(0, 0);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      targetMouse.x = ((e.clientX - rect.left) / width) * 2 - 1;
      targetMouse.y = -((e.clientY - rect.top) / height) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 6. Animation Loop
    let animationFrameId: number;
    
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Smooth mouse follow
      mouse.x += (targetMouse.x - mouse.x) * 0.05;
      mouse.y += (targetMouse.y - mouse.y) * 0.05;

      const posArr = geometry.attributes.position.array as Float32Array;
      const linePosArr = lineGeometry.attributes.position.array as Float32Array;
      let lineIdx = 0;

      // Mouse attraction vector
      const mouseVec = new THREE.Vector3(mouse.x * 200, mouse.y * 200, 0);

      for (let i = 0; i < particleCount; i++) {
        let px = posArr[i * 3];
        let py = posArr[i * 3 + 1];
        let pz = posArr[i * 3 + 2];

        // Move position by velocity
        px += velocities[i].x;
        py += velocities[i].y;
        pz += velocities[i].z;

        // Boundaries checks
        if (Math.abs(px) > 200) velocities[i].x *= -1;
        if (Math.abs(py) > 200) velocities[i].y *= -1;
        if (Math.abs(pz) > 200) velocities[i].z *= -1;

        // Mouse gravity pull
        const posVec = new THREE.Vector3(px, py, pz);
        const dist = posVec.distanceTo(mouseVec);
        if (dist < 120) {
          const force = (120 - dist) * 0.003;
          const pull = new THREE.Vector3().subVectors(mouseVec, posVec).normalize().multiplyScalar(force);
          px += pull.x;
          py += pull.y;
        }

        posArr[i * 3] = px;
        posArr[i * 3 + 1] = py;
        posArr[i * 3 + 2] = pz;
      }

      geometry.attributes.position.needsUpdate = true;

      // Update lines
      for (let i = 0; i < particleCount; i++) {
        const x1 = posArr[i * 3];
        const y1 = posArr[i * 3 + 1];
        const z1 = posArr[i * 3 + 2];

        for (let j = i + 1; j < particleCount; j++) {
          if (lineIdx >= maxConnections * 2) break;

          const x2 = posArr[j * 3];
          const y2 = posArr[j * 3 + 1];
          const z2 = posArr[j * 3 + 2];

          const dx = x1 - x2;
          const dy = y1 - y2;
          const dz = z1 - z2;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          // Draw line if points are close
          if (dist < 65) {
            linePosArr[lineIdx * 3] = x1;
            linePosArr[lineIdx * 3 + 1] = y1;
            linePosArr[lineIdx * 3 + 2] = z1;

            linePosArr[(lineIdx + 1) * 3] = x2;
            linePosArr[(lineIdx + 1) * 3 + 1] = y2;
            linePosArr[(lineIdx + 1) * 3 + 2] = z2;

            lineIdx += 2;
          }
        }
      }

      // Clear remaining coordinates
      for (let i = lineIdx; i < maxConnections * 2; i++) {
        linePosArr[i * 3] = 0;
        linePosArr[i * 3 + 1] = 0;
        linePosArr[i * 3 + 2] = 0;
      }

      lineGeometry.attributes.position.needsUpdate = true;

      // Slow rotation of entire network
      particles.rotation.y += 0.0006;
      lines.rotation.y += 0.0006;

      renderer.render(scene, camera);
    };

    animate();

    // 7. Resize Handler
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
      window.removeEventListener('mousemove', handleMouseMove);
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
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />
  );
};

export default Interactive3DNetwork;
