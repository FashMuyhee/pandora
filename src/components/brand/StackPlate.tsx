import Svg, { Path } from 'react-native-svg';

import type { PlateFaces } from '@/theme/brand';

/** Props for `StackPlate`. */
export interface StackPlateProps {
  /** Edge of the square drawing in px (the full 108-unit icon grid). */
  size: number;
  /** Centre of the plate's top face on the 108-unit grid. */
  cy: number;
  faces: PlateFaces;
}

/**
 * One isometric plate of the Lifted Stack mark, drawn on the full 108-unit adaptive-icon grid so
 * plates can be layered and moved independently.
 */
export function StackPlate({ size, cy, faces }: StackPlateProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 108 108">
      <Path d={`M32 ${cy} L54 ${cy + 12} L54 ${cy + 16} L32 ${cy + 4} Z`} fill={faces.left} />
      <Path d={`M54 ${cy + 12} L76 ${cy} L76 ${cy + 4} L54 ${cy + 16} Z`} fill={faces.right} />
      <Path d={`M54 ${cy - 12} L76 ${cy} L54 ${cy + 12} L32 ${cy} Z`} fill={faces.top} />
    </Svg>
  );
}
