"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const LightContext = createContext({
  lightActive: false,
  setLightActive: (_: boolean) => {},
});

export function useLightEffect() {
  return useContext(LightContext);
}

export function LightProvider({ children }: { children: ReactNode }) {
  const [lightActive, setLightActive] = useState(false);
  return (
    <LightContext value={{ lightActive, setLightActive }}>
      {children}
    </LightContext>
  );
}
