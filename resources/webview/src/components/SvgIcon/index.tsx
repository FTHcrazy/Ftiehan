import type { ComponentType, SVGProps } from "react";

export type SvgComponent = ComponentType<SVGProps<SVGSVGElement>>;

export interface SvgIconProps extends SVGProps<SVGSVGElement> {
  icon: SvgComponent;
}

export default function SvgIcon({ icon: Icon, width = 20, height = 20, ...props }: SvgIconProps) {
  return <Icon width={width} height={height} {...props} />;
}
