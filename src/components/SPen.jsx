/**
 * S Pen ONLY — extracted from Model1 gltfjsx.
 * Renders the S_Pen_Body subtree with proper hierarchy.
 * `tintColor` overrides pen body material color.
 */
import React, { forwardRef, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const GLB = '/models/galaxy-s26-ultra-cobalt-violet-cp.glb';

export const SPen = forwardRef(function SPen({ tintColor, ...props }, ref) {
  const { nodes, materials } = useGLTF(GLB);

  // Pen materials — phone-family color with premium anodized sheen
  const penMats = useMemo(() => {
    if (!tintColor) return materials;
    const tint = new THREE.Color(tintColor);

    // Body — slight metallic + glossy clearcoat (like anodized aluminum pen)
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: tint,
      metalness: 0.35,
      roughness: 0.32,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
    });
    // Button — a touch darker, slightly more matte for tactile contrast
    const btnMat = new THREE.MeshPhysicalMaterial({
      color: tint.clone().multiplyScalar(0.85),
      metalness: 0.25,
      roughness: 0.45,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25,
    });
    // Tail cap — matches body
    const tailMat = new THREE.MeshPhysicalMaterial({
      color: tint.clone().multiplyScalar(0.9),
      metalness: 0.35,
      roughness: 0.32,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
    });
    // Tip — darker metallic accent
    const tipMat = new THREE.MeshPhysicalMaterial({
      color: tint.clone().multiplyScalar(0.6),
      metalness: 0.6,
      roughness: 0.25,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    });
    return {
      ...materials,
      Pen_Body: bodyMat,
      Pen_Button: btnMat,
      BackCam_Case_Side_2: tailMat,
      Rearcase_light: tipMat,
    };
  }, [tintColor, materials]);

  return (
    <group ref={ref} {...props} dispose={null}>
      <mesh
        geometry={nodes.S_Pen_Body.geometry}
        material={penMats.Pen_Body}
        position={[-0.033, 0.004, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={0.001}
      >
        <mesh geometry={nodes.S_Pen_Ball.geometry} material={penMats.Pen_Body} />
        <mesh geometry={nodes.S_Pen_Button.geometry} material={penMats.Pen_Button} position={[0, 1.652, 23.294]} />
        <mesh geometry={nodes.S_pen_Tail.geometry} material={penMats.BackCam_Case_Side_2} position={[0, -0.129, 82.778]} />
        <mesh
          geometry={nodes.S_Pen_Tip_2.geometry}
          material={penMats.Rearcase_light}
          position={[0, -0.129, 82.263]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={10}
        >
          <mesh geometry={nodes.S_Pen_Tip.geometry} material={penMats.Rearcase_light} position={[-0.001, -0.296, 0]} scale={[1.22, 1, 1.054]} />
        </mesh>
      </mesh>
    </group>
  );
});

useGLTF.preload(GLB);
