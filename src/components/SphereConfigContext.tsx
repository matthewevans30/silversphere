"use client";

import { createContext, useContext, useState } from "react";

export interface SphereConfig {
  // Grid
  dotSpacing: number;
  gridDotRadius: number;
  gridBaseOpacity: number;
  // Sphere
  sphereRadius: number;
  sphereDotRadius: number;
  rotationSpeedY: number;
  rotationSpeedX: number;
  // Panels
  panelSubdivision: number;
  edgeSamples: number;
  panelGap: number;
  // Cursor
  cursorLightRadius: number;
  gridPullStrength: number;
  warpRadius: number;
  warpStrength: number;
  // Glow
  glowScale: number;
  glowOpacity: number;
}

export const defaultConfig: SphereConfig = {
  dotSpacing: 18,
  gridDotRadius: 1,
  gridBaseOpacity: 0.2,
  sphereRadius: 180,
  sphereDotRadius: 1,
  rotationSpeedY: 0.15,
  rotationSpeedX: 0.075,
  panelSubdivision: 0,
  edgeSamples: 13,
  panelGap: 2,
  cursorLightRadius: 100,
  gridPullStrength: 0.15,
  warpRadius: 120,
  warpStrength: 0.35,
  glowScale: 1.2,
  glowOpacity: 0.16,
};

type SphereConfigContextType = {
  config: SphereConfig;
  setConfig: (patch: Partial<SphereConfig>) => void;
};

const SphereConfigContext = createContext<SphereConfigContextType>({
  config: defaultConfig,
  setConfig: () => {},
});

export function SphereConfigProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [config, setConfigState] = useState<SphereConfig>(defaultConfig);
  const setConfig = (patch: Partial<SphereConfig>) =>
    setConfigState((prev) => ({ ...prev, ...patch }));
  return (
    <SphereConfigContext.Provider value={{ config, setConfig }}>
      {children}
    </SphereConfigContext.Provider>
  );
}

export function useSphereConfig() {
  return useContext(SphereConfigContext);
}
