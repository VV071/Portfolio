import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { waterRippleShader } from '../shaders/waterRipple';
import { motion, AnimatePresence } from 'framer-motion';
import './WaterDropIntro.css';

function WaterRipple({ onComplete, startRipple }) {
    const meshRef = useRef();
    const [rippleStartTime, setRippleStartTime] = useState(null);

    useFrame((state) => {
        if (!meshRef.current || !startRipple) return;

        if (rippleStartTime === null) {
            setRippleStartTime(state.clock.elapsedTime);
        }

        const elapsed = state.clock.elapsedTime - rippleStartTime;

        // Update shader uniforms
        meshRef.current.material.uniforms.uTime.value = elapsed;

        // Dynamic ripple strength that fades in
        const strength = Math.min(elapsed * 2, 0.6);
        meshRef.current.material.uniforms.uRippleStrength.value = strength;

        // After some time, start fade out the entire intro
        if (elapsed > 2.0) {
            const progress = Math.min((elapsed - 2.0) / 1.5, 1.0);
            meshRef.current.material.uniforms.uProgress.value = progress;

            if (progress >= 1.0) {
                onComplete();
            }
        }
    });

    const shaderMaterial = new THREE.ShaderMaterial({
        vertexShader: waterRippleShader.vertexShader,
        fragmentShader: waterRippleShader.fragmentShader,
        uniforms: {
            uTime: { value: 0 },
            uRippleCenter: { value: new THREE.Vector2(0.5, 0.5) },
            uRippleStrength: { value: 0 },
            uRippleSize: { value: 15 },
            uProgress: { value: 0 },
            uColor1: { value: new THREE.Color('#000000') }, // Base black
            uColor2: { value: new THREE.Color('#1a1a2e') }, // Deep blue
            uColor3: { value: new THREE.Color('#6366f1') }, // Indigo highlight
        },
        transparent: true,
        side: THREE.DoubleSide,
    });

    return (
        <mesh ref={meshRef} material={shaderMaterial}>
            <planeGeometry args={[20, 20, 256, 256]} />
        </mesh>
    );
}

export default function WaterDropIntro({ onComplete }) {
    const [startRipple, setStartRipple] = useState(false);
    const [showDrop, setShowDrop] = useState(true);
    const [showSkip, setShowSkip] = useState(false);

    useEffect(() => {
        const skipTimer = setTimeout(() => setShowSkip(true), 1500);
        return () => clearTimeout(skipTimer);
    }, []);

    const handleDropAnimationComplete = () => {
        setStartRipple(true);
        // Hide the drop slightly after it hits to simulate merging with surface
        setTimeout(() => setShowDrop(false), 50);
    };

    return (
        <div className="water-intro-container">
            <Canvas
                camera={{ position: [0, 0, 5], fov: 45 }}
                style={{ background: '#000000' }}
            >
                <WaterRipple onComplete={onComplete} startRipple={startRipple} />
            </Canvas>

            <AnimatePresence>
                {showDrop && (
                    <motion.div
                        className="drop-container"
                        initial={{ y: '-100vh', scale: 0.5, opacity: 1 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={{ scale: 2, opacity: 0 }}
                        transition={{
                            duration: 0.8,
                            ease: [0.45, 0, 0.55, 1], // Custom "gravity" ease
                        }}
                        onAnimationComplete={handleDropAnimationComplete}
                    >
                        <div className="water-drop"></div>
                    </motion.div>
                )}
            </AnimatePresence>

            {showSkip && (
                <motion.button
                    className="skip-button"
                    onClick={onComplete}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    Skip
                </motion.button>
            )}
        </div>
    );
}
