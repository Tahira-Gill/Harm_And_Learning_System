import { LEVEL_META, type HLSLevel } from "@/types";

interface Props {
  level: HLSLevel;
  short?: boolean;
}

export default function LevelBadge({ level, short }: Props) {
  const meta = LEVEL_META[level];
  const num = level.replace("Level ", "L");
  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold"
      style={{ background: meta.color, color: meta.textColor }}
    >
      {short ? num : level}
    </span>
  );
}
