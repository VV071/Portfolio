/**
 * ParticleBackground.jsx
 *
 * A Three.js powered particle field that:
 *  - Replaces the CSS FloatingLines component
 *  - 2 000 particles displaced by layered simplex noise over time
 *  - Mouse parallax: particles gently repel from the cursor
 *  - Scroll: particles drift upward as you scroll down
 *  - Performance: single BufferGeometry + custom ShaderMaterial (no instancing overhead)
 */
import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { particleVertexShader, particleFragmentShader } from '../../shaders/particles';

const COUNT = 2000;

function Particles() {
    const { viewport, gl } = useThree();
    const meshRef = useRef();

    // Build geometry once
    const { positions, sizes, speeds, offsets } = useMemo(() => {
        const positions = new Float32Array(COUNT * 3);
        const sizes = new Float32Array(COUNT);
        const speeds = new Float32Array(COUNT);
        const offsets = new Float32Array(COUNT);

        for (let i = 0; i < COUNT; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 20;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 6;

            sizes[i] = Math.random() * 1.8 + 0.6;
            speeds[i] = Math.random() * 1.2 + 0.4;
            offsets[i] = Math.random() * Math.PI * 2;
        }
        return { positions, sizes, speeds, offsets };
    }, []);

    // Shader uniforms (stable ref)
    const uniforms = useMemo(() => ({
        uTime: { value: 0 },
        uScrollY: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    }), []);

    useFrame(({ clock, pointer }) => {
        if (!meshRef.current) return;
        const u = meshRef.current.material.uniforms;
        u.uTime.value = clock.elapsedTime;
        u.uScrollY.value = window.scrollY;
        u.uMouse.value.set(pointer.x, pointer.y);
    });

    return (
        <points ref={meshRef}>
            <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[positions, 3]} />
                <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
                <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
                <bufferAttribute attach="attributes-aOffset" args={[offsets, 1]} />
            </bufferGeometry>
            <shaderMaterial
                vertexShader={particleVertexShader}
                fragmentShader={particleFragmentShader}
                uniforms={uniforms}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

export default function ParticleBackground() {
    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: -1,
                pointerEvents: 'none',
            }}
        >
            <Canvas
                camera={{ position: [0, 0, 8], fov: 60 }}
                dpr={[1, 2]}
                style={{ background: 'transparent' }}
                gl={{ antialias: false, alpha: true }}
            >
                <Particles />
            </Canvas>
        </div>
    );
}
