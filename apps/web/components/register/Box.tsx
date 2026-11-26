import { checkTileClass } from "../kit";
import { Tick } from "./Tick";

export function Box({ size = 26 }: { size?: number }) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center ${checkTileClass} [&>svg]:hidden peer-checked:[&>svg]:block`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Tick size={size - 8} draw />
    </span>
  );
}
