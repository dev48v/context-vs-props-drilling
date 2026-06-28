// Tallies how many nodes re-rendered in each tree since the last "change value"
// click. Read with useSyncExternalStore so the summary bar never re-renders the trees.

let drill = 0;
let ctx = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const counts = {
  bump(tree: "drill" | "ctx") {
    if (tree === "drill") drill += 1;
    else ctx += 1;
    emit();
  },
  resetEpoch() {
    drill = 0;
    ctx = 0;
    emit();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  snapshot: () => drill * 1000 + ctx, // cheap stable scalar snapshot
  drill: () => drill,
  ctx: () => ctx,
};
