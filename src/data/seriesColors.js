// Shared by interactive curves, report curves and report comparison bars.
export const colors = {
  right: ["oklch(0.792 0.209 151.711)", "oklch(84.1% 0.238 128.85)", "oklch(90.5% 0.182 98.111)"],
  left: ["oklch(70.4% 0.191 22.216)", "oklch(71.8% 0.202 349.761)", "oklch(71.4% 0.203 305.504)"],
  fallback: ["oklch(62.3% 0.214 259.815)", "oklch(68.5% 0.169 237.323)", "oklch(71.5% 0.143 215.221)"],
};

// Count attempts separately for each measured direction and leg.
export function isometricTrials(files, directions = files.map(f => f.rawObject.isometric?.protocol.direction)) {
  const keys = files.map((file, i) => file.legSide + ":" + directions[i]);
  const counts = new Map();
  return files.map((file, i) => {
    const key = keys[i];
    const n = (counts.get(key) ?? 0) + 1;
    counts.set(key, n);
    const right = file.legSide === "right";
    const lightness = [35, 63, 43, 26, 72][(n - 2) % 5];
    const colour = n === 1 ? (right ? "#00ce73" : "#ff5964")
      : `hsl(${right ? 151 : 356} 78% ${lightness}%)`;
    return {colour, attempt: n > 1 || keys.lastIndexOf(key) > i ? n : null};
  });
}
