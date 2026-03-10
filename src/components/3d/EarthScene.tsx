import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial, Stars } from '@react-three/drei';
import * as THREE from 'three';

const AnimatedSphere = () => {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.1;
            meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.15;
        }
    });

    return (
        <Sphere args={[1, 64, 64]} ref={meshRef}>
            <MeshDistortMaterial
                color="#00D2FF"
                attach="material"
                distort={0.4}
                speed={1.5}
                roughness={0.2}
                metalness={0.8}
                wireframe={true}
                transparent={true}
                opacity={0.15}
            />
        </Sphere>
    );
};

const EnhancedSphere = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    useFrame((state) => {
        if (meshRef.current) {
            meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
        }
    });

    return (
        <Sphere args={[0.9, 32, 32]} ref={meshRef}>
            <meshStandardMaterial
                color="#0A2F50"
                roughness={0.5}
                metalness={0.5}
            />
        </Sphere>
    );
};

interface EarthSceneProps {
    className?: string;
    style?: React.CSSProperties;
}

export const EarthScene: React.FC<EarthSceneProps> = ({ className, style }) => {
    return (
        <div className={className} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, opacity: 0.6, ...style, pointerEvents: 'none' }}>
            <Canvas camera={{ position: [0, 0, 3], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={1.5} color="#00D2FF" />
                <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#FF3B30" />
                <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />

                <EnhancedSphere />
                <AnimatedSphere />

                <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
            </Canvas>
        </div>
    );
};

export default EarthScene;
