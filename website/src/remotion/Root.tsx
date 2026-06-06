import React from "react";
import { Composition } from "remotion";
import { SmartSignalExplainer } from "./SmartSignalExplainer";

export function RemotionRoot() {
  return (
    <Composition
      id="SmartSignalExplainer"
      component={SmartSignalExplainer}
      durationInFrames={900}
      fps={30}
      width={1920}
      height={1080}
    />
  );
}
