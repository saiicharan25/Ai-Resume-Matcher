import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
// Using raw mouse handlers to avoid OrbitControls import issues, which makes it 100% self-contained and bulletproof!

interface ThreeDVectorSpaceProps {
  score: number;
}

const ThreeDVectorSpace: React.FC<ThreeDVectorSpaceProps> = ({ score }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene, Camera, Renderer Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0d1a);

    const camera = new THREE.PerspectiveCamera(45, width / height, 1, 1000);
    camera.position.set(15, 12, 22);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Grids and Axes (Visualizing semantic boundary)
    const size = 20;
    const divisions = 20;
    
    // Grid floor
    const gridHelper = new THREE.GridHelper(size, divisions, 0x6366f1, 0x1f2937);
    gridHelper.position.y = -6;
    gridHelper.material.opacity = 0.25;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // 3D coordinate box lines
    const boxGeom = new THREE.BoxGeometry(size, 12, size);
    const edges = new THREE.EdgesGeometry(boxGeom);
    const boxLine = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x6366f1, opacity: 0.1, transparent: true }));
    scene.add(boxLine);

    // 3. Coordinate Axes lines
    const axes = new THREE.Group();
    const axisMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 });
    
    // X - Red, Y - Green, Z - Blue
    const xPoints = [new THREE.Vector3(-10, -6, -10), new THREE.Vector3(10, -6, -10)];
    const yPoints = [new THREE.Vector3(-10, -6, -10), new THREE.Vector3(-10, 6, -10)];
    const zPoints = [new THREE.Vector3(-10, -6, -10), new THREE.Vector3(-10, -6, 10)];
    
    const drawAxis = (pts: THREE.Vector3[], col: number) => {
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = axisMat.clone();
      m.color.setHex(col);
      return new THREE.Line(g, m);
    };

    axes.add(drawAxis(xPoints, 0xef4444)); // X
    axes.add(drawAxis(yPoints, 0x10b981)); // Y
    axes.add(drawAxis(zPoints, 0x3b82f6)); // Z
    scene.add(axes);

    // 4. Create semantic node group
    const nodeGroup = new THREE.Group();
    scene.add(nodeGroup);

    // Helper to generate glowing spheres
    const createSphereNode = (color: number, size: number, x: number, y: number, z: number) => {
      const geom = new THREE.SphereGeometry(size, 32, 32);
      // Basic glowing material
      const mat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.95
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(x, y, z);
      
      // Wireframe overlay for premium tech look
      const wireGeom = new THREE.SphereGeometry(size * 1.2, 8, 8);
      const wireMat = new THREE.MeshBasicMaterial({
        color: color,
        wireframe: true,
        transparent: true,
        opacity: 0.2
      });
      const wireMesh = new THREE.Mesh(wireGeom, wireMat);
      mesh.add(wireMesh);
      
      nodeGroup.add(mesh);
      return mesh;
    };

    // Main nodes:
    // A: Your Resume (Center of attention, glowing Green)
    const resumeNode = createSphereNode(0x10b981, 0.7, 0, 0, 0);

    // B: Target Job Description (distance depends on score)
    // Inversely proportional distance: higher score = closer
    const targetDist = 12 * (1 - score / 100) + 1.5;
    const targetAngle = Math.PI / 6;
    const targetX = Math.cos(targetAngle) * targetDist;
    const targetZ = Math.sin(targetAngle) * targetDist;
    const targetY = (Math.random() - 0.5) * 4;
    
    const targetNode = createSphereNode(0xa855f7, 0.6, targetX, targetY, targetZ);

    // Line connecting Resume to Target JD
    const lineGeom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(targetX, targetY, targetZ)
    ]);
    const lineMat = new THREE.LineDashedMaterial({
      color: 0x22d3ee,
      dashSize: 0.5,
      gapSize: 0.3,
      transparent: true,
      opacity: 0.6
    });
    const connector = new THREE.Line(lineGeom, lineMat);
    connector.computeLineDistances(); // Needed for dashed lines
    nodeGroup.add(connector);

    // C: Market Job Clusters (Floating background job nodes)
    const clusterJobsCount = 20;
    const clusterNodes: THREE.Mesh[] = [];

    for (let i = 0; i < clusterJobsCount; i++) {
      // Random coordinates in space
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      // Place them inside a cluster shell
      const r = 5 + Math.random() * 8;
      
      const cx = r * Math.sin(phi) * Math.cos(theta);
      const cy = (Math.random() - 0.5) * 8;
      const cz = r * Math.sin(phi) * Math.sin(theta);
      
      // Some jobs are close (similar), some far (dissimilar)
      const isSimilar = r < 9;
      const nodeCol = isSimilar ? 0x6366f1 : 0x475569;
      const sizeNode = isSimilar ? 0.3 : 0.2;
      
      const node = createSphereNode(nodeCol, sizeNode, cx, cy, cz);
      clusterNodes.push(node);

      // Add thin line to center for similar jobs to show clustering
      if (isSimilar && Math.random() < 0.4) {
        const cG = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(cx, cy, cz)
        ]);
        const cM = new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.15 });
        const cL = new THREE.Line(cG, cM);
        nodeGroup.add(cL);
      }
    }

    // 5. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    // 6. Manual Rotation / Interaction logic (No OrbitControls dependency)
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaMove = {
        x: e.clientX - previousMousePosition.x,
        y: e.clientY - previousMousePosition.y
      };

      nodeGroup.rotation.y += deltaMove.x * 0.008;
      nodeGroup.rotation.x += deltaMove.y * 0.008;
      axes.rotation.y += deltaMove.x * 0.008;
      axes.rotation.x += deltaMove.y * 0.008;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // Touch support for mobile
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaMove = {
        x: e.touches[0].clientX - previousMousePosition.x,
        y: e.touches[0].clientY - previousMousePosition.y
      };
      nodeGroup.rotation.y += deltaMove.x * 0.008;
      nodeGroup.rotation.x += deltaMove.y * 0.008;
      axes.rotation.y += deltaMove.x * 0.008;
      axes.rotation.x += deltaMove.y * 0.008;
      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    container.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    // 7. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      // Idle rotation if not dragging
      if (!isDragging) {
        nodeGroup.rotation.y += 0.002;
        axes.rotation.y += 0.002;
      }

      // Orbit animations (slight hovering)
      resumeNode.position.y = Math.sin(elapsed * 2) * 0.15;
      targetNode.position.y = targetY + Math.cos(elapsed * 1.5) * 0.15;

      // Pulse connection line opacity
      (connector.material as THREE.LineDashedMaterial).opacity = 0.4 + Math.sin(elapsed * 4) * 0.2;

      // Morph background nodes slightly
      clusterNodes.forEach((node, i) => {
        node.position.y += Math.sin(elapsed + i) * 0.002;
      });

      renderer.render(scene, camera);
    };

    animate();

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
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [score]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* 3D Container */}
      <div ref={containerRef} style={{ width: '100%', height: '100%', borderRadius: '12px', overflow: 'hidden' }} />
      
      {/* 3D Legend HUD overlay */}
      <div style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        padding: '10px 14px',
        borderRadius: '8px',
        background: 'rgba(5, 8, 22, 0.85)',
        border: '1px solid rgba(99, 102, 241, 0.2)',
        backdropFilter: 'blur(10px)',
        fontSize: '0.7rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        pointerEvents: 'none'
      }}>
        <div style={{ fontWeight: 700, color: 'white', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Semantic Coordinates</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} /> Your Resume (Origin)</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#a855f7' }} /> Target JD (d = {1.0 - score/100})</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#6366f1' }} /> Similar Market Jobs</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#475569' }} /> Unrelated Jobs</div>
        <div style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', marginTop: '4px', fontStyle: 'italic' }}>🖱️ Drag to rotate view</div>
      </div>
    </div>
  );
};

export default ThreeDVectorSpace;
