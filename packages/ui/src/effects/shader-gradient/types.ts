export interface ShaderGradientProps {
  class?: string;
  /** Warm stop. Any CSS color, including `var(--token)`. Read at the left edge of the plane. */
  color1?: string;
  /** Middle stop. Read at the right edge of the plane. */
  color2?: string;
  /** Cool stop. Mixed in by the noise displacement, so it rides the crests and troughs. */
  color3?: string;
  /** false freezes the field at `uTime`. Forced false when the visitor asks for reduced motion. */
  animate?: boolean;
  /** How much of the sheet you see. Higher shows more folds, and each one is smaller. */
  cDistance?: number;
  /** Direction of the folds, in degrees. */
  rotationZ?: number;
  /** Noise travel speed. */
  uSpeed?: number;
  /** Displacement amplitude. Drives how far color3 pushes into the mix. */
  uStrength?: number;
  /** Starting time offset in seconds. Two instances with different offsets never sit on the same frame. */
  uTime?: number;
}

/** Everything the renderer needs, with colors already resolved to 0..1 RGB triplets. */
export interface ShaderGradientUniforms {
  color1: [number, number, number];
  color2: [number, number, number];
  color3: [number, number, number];
  bgColor: [number, number, number];
  brightness: number;
  cAzimuthAngle: number;
  cPolarAngle: number;
  cDistance: number;
  fov: number;
  positionX: number;
  positionY: number;
  positionZ: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  uDensity: number;
  uSpeed: number;
  uStrength: number;
  grain: boolean;
  grainRadius: number;
}
