import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useScroll } from 'framer-motion';

function PhotoPlane({ photoUrl }) {
    const meshRef = useRef();
    const { scrollYProgress } = useScroll();

    // useTexture handles the crossOrigin logic
    const texture = useTexture(photoUrl);

    useMemo(() => {
        if (texture) {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.minFilter = THREE.LinearFilter;
        }
    }, [texture]);

    useFrame((state) => {
        if (!meshRef.current) return;
        const scroll = scrollYProgress.get();
        const time = state.clock.getElapsedTime();
        meshRef.current.position.y = scroll * 2.0 + Math.sin(time * 0.5) * 0.1;
        meshRef.current.position.x = Math.cos(time * 0.3) * 0.1;
        meshRef.current.rotation.x = scroll * 0.2;
        meshRef.current.rotation.y = Math.sin(time * 0.2) * 0.05;
        meshRef.current.material.opacity = Math.max(0.0, 0.4 - scroll * 0.8);
    });

    return (
        <mesh ref={meshRef} position={[2, 0, -5]}>
            <planeGeometry args={[14, 18]} />
            <meshStandardMaterial
                map={texture}
                transparent
                opacity={0.4}
                roughness={1}
                metalness={0}
            />
        </mesh>
    );
}

export default function PhotoCanvas({ photoUrl }) {
    if (!photoUrl) return null;

    return (
        <div className="photo-canvas-container" style={{
            position: 'fixed',
            inset: 0,
            zIndex: -1,
            pointerEvents: 'none'
        }}>
            <Canvas
                camera={{ position: [0, 0, 10], fov: 45 }}
                gl={{ antialias: true, alpha: true }}
            >
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#6366f1" />

                {/* Boundary to prevent CORS/Loading errors from crashing the app */}
                <Suspense fallback={null}>
                    <PhotoPlane photoUrl={photoUrl} />
                </Suspense>

                <fog attach="fog" args={['#000', 5, 20]} />
            </Canvas>

            <div style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(circle at 75% 50%, transparent 0%, rgba(0,0,0,0.85) 100%)'
            }} />
        </div>
    );
}
