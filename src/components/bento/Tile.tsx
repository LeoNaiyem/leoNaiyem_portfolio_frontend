import type { CSSProperties, ReactNode } from "react";
import type { IconType } from "react-icons";

/**
 * Position of a tile for each view: [desktop client, desktop recruiter, phone client, phone recruiter].
 * "Desktop" means two columns and up. Lower numbers come first.
 */
export type TileOrder = readonly [number, number, number, number];

interface TileProps {
  order: TileOrder;
  className?: string;
  id?: string;
  children: ReactNode;
}

export default function Tile({ order, className = "", id, children }: TileProps) {
  const style = { "--d-c": order[0], "--d-r": order[1], "--m-c": order[2], "--m-r": order[3] } as CSSProperties;

  return (
    <div
      id={id}
      style={style}
      className={`tile reveal flex scroll-mt-20 flex-col rounded-2xl border border-border bg-surface p-5 transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 ${className}`}
    >
      {children}
    </div>
  );
}

/** The small monospace heading at the top of a tile. */
export function TileLabel({ icon: Icon, children, aside }: { icon?: IconType; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-muted uppercase">
        {Icon && <Icon aria-hidden className="size-3.5" />}
        {children}
      </h2>
      {aside}
    </div>
  );
}
