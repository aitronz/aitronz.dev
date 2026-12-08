// Fallback types for "@lucide/astro".

declare module "@lucide/astro" {
  import type { HTMLAttributes } from "astro/types";

  type IconProps = HTMLAttributes<"svg"> & {
    size?: number | string;
  };

  type IconComponent = (props: IconProps) => unknown;

  export const ArrowRight: IconComponent;
  export const ArrowUpRight: IconComponent;
  export const Coffee: IconComponent;
  export const Command: IconComponent;
  export const Copy: IconComponent;
  export const FileDown: IconComponent;
  export const Lock: IconComponent;
  export const Menu: IconComponent;
  export const Moon: IconComponent;
  export const Music: IconComponent;
  export const Pause: IconComponent;
  export const Sun: IconComponent;
  export const X: IconComponent;
}
