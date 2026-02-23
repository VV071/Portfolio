/**
 * ProjectScene.jsx
 *
 * A tiny Three.js canvas embedded in each project card's thumbnail area.
 * Each project gets a distinct geometry + colour accent so every card
 * looks unique.  The scene:
 *  - Renders a slowly rotating, wireframe-outlined geometry
 *  - Geometry morphs with audio-reactive-style noise on hover
 *  - Emits soft additive light from the centre
 *
 * Props:
 *   index   {number}  — project index (0,1,2…) selects geometry & palette
 *   hover   {boolean} — from parent's onMouseEnter / onMouseLeave
 */
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Per-project palette & geometry
const CONFIGS = [
    {
        color: '#6366f1',   // indigo
        emissive: '#4338ca',
        Geo: () => <torusKnotGeometry args={[0.55, 0.18, 180, 20, 2, 3]} />,
    },
    {
        color: '#06b6d4',   // cyan
        emissive: '#0891b2',
        Geo: () => <icosahedronGeometry args={[0.7, 3]} />,
    },
    {
        color: '#ec4899',   // pink
        emissive: '#db2777',
        Geo: () => <octahedronGeometry args={[0.7, 2]} />,
    },
    {
        color: '#10b981',   // emerald
        emissive: '#059669',
        Geo: () => <dodecahedronGeometry args={[0.65, 1]} />,
    },
    {
        color: '#f59e0b',   // amber
        emissive: '#d97706',
        Geo: () => <torusGeometry args={[0.55, 0.22, 32, 80]} />,
    },
    {
        color: '#8b5cf6',   // violet
        emissive: '#7c3aed',
        Geo: () => <tetrahedronGeometry args={[0.8, 2]} />,
    },
];

function SceneMesh({ config, hover }) {
    const solidRef = useRef();
    const wireRef = useRef();

    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        const speed = hover ? 2.0 : 0.5;

        if (solidRef.current) {
            solidRef.current.rotation.x = t * speed * 0.3;
            solidRef.current.rotation.y = t * speed * 0.5;
            // Pulse scale on hover
            const pulse = hover ? 1 + Math.sin(t * 8) * 0.04 : 1;
            solidRef.current.scale.setScalar(pulse);
        }
        if (wireRef.current) {
            wireRef.current.rotation.x = solidRef.current?.rotation.x || 0;
            wireRef.current.rotation.y = solidRef.current?.rotation.y || 0;
            wireRef.current.scale.setScalar((solidRef.current?.scale.x || 1) * 1.02);
        }
    });

    const { color, emissive, Geo } = config;

    return (
        <>
            {/* Solid inner mesh */}
            <mesh ref={solidRef}>
                <Geo />
                <meshStandardMaterial
                    color={color}
                    emissive={emissive}
                    emissiveIntensity={hover ? 0.8 : 0.3}
                    roughness={0.15}
                    metalness={0.7}
                    transparent
                    opacity={0.85}
                />
            </mesh>

            {/* Wireframe overlay */}
            <mesh ref={wireRef}>
                <Geo />
                <meshBasicMaterial
                    color={color}
                    wireframe
                    transparent
                    opacity={hover ? 0.5 : 0.2}
                />
            </mesh>

            {/* Centre glow point light */}
            <pointLight
                color={color}
                intensity={hover ? 3 : 1}
                distance={4}
                decay={2}
            />
        </>
    );
}

export default function ProjectScene({ index = 0, hover = false }) {
    const config = CONFIGS[index % CONFIGS.length];

    return (
        <Canvas
            camera={{ position: [0, 0, 2.2], fov: 45 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ background: 'transparent', width: '100%', height: '100%' }}
        >
            <ambientLight intensity={0.2} />
            <SceneMesh config={config} hover={hover} />
        </Canvas>
    );
}
