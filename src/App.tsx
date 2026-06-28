import { createContext, memo, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { counts } from "./store";

function useNode(tree: "drill" | "ctx") {
  const n = useRef(0);
  const ref = useRef<HTMLDivElement | null>(null);
  n.current += 1;
  useEffect(() => {
    counts.bump(tree);
    const el = ref.current;
    if (el) {
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
    }
  });
  return { n: n.current, ref };
}

function Card({ r, name, sub, n, kind }: { r: React.RefObject<HTMLDivElement | null>; name: string; sub: string; n: number; kind?: string }) {
  return (
    <div ref={r} className={"node " + (kind || "")}>
      <div className="nh">
        <span className="nn">{name}</span>
        <span className="rc">×{n}</span>
      </div>
      <div className="ns">{sub}</div>
    </div>
  );
}

/* ---- LEFT: prop drilling (every level receives + passes `value`) ---- */
const DLeaf = memo(function DLeaf({ value }: { value: number }) {
  const { n, ref } = useNode("drill");
  return <Card r={ref} name="Leaf (sink)" sub={`uses value = ${value}`} n={n} kind="sink" />;
});
const DC = memo(function DC({ value }: { value: number }) {
  const { n, ref } = useNode("drill");
  return <div className="lvl"><Card r={ref} name="Middle C" sub="receives + passes value ↓" n={n} /><DLeaf value={value} /></div>;
});
const DB = memo(function DB({ value }: { value: number }) {
  const { n, ref } = useNode("drill");
  return <div className="lvl"><Card r={ref} name="Middle B" sub="receives + passes value ↓" n={n} /><DC value={value} /></div>;
});
const DA = memo(function DA({ value }: { value: number }) {
  const { n, ref } = useNode("drill");
  return <div className="lvl"><Card r={ref} name="Top A" sub="receives + passes value ↓" n={n} /><DB value={value} /></div>;
});

/* ---- RIGHT: React Context (intermediates don't know about `value`) ---- */
const ThemeCtx = createContext(0);
function CLeaf() {
  const value = useContext(ThemeCtx);
  const { n, ref } = useNode("ctx");
  return <Card r={ref} name="Leaf (consumer)" sub={`useContext() = ${value}`} n={n} kind="sink" />;
}
const CC = memo(function CC() {
  const { n, ref } = useNode("ctx");
  return <div className="lvl"><Card r={ref} name="Middle C" sub="doesn't know about value" n={n} /><CLeaf /></div>;
});
const CB = memo(function CB() {
  const { n, ref } = useNode("ctx");
  return <div className="lvl"><Card r={ref} name="Middle B" sub="doesn't know about value" n={n} /><CC /></div>;
});
const CA = memo(function CA() {
  const { n, ref } = useNode("ctx");
  return <div className="lvl"><Card r={ref} name="Top A" sub="doesn't know about value" n={n} /><CB /></div>;
});

function Summary() {
  useSyncExternalStore(counts.subscribe, counts.snapshot);
  return (
    <div className="summary">
      <div className="sm drill"><b>{counts.drill()}</b><span>nodes re-rendered · prop drilling</span></div>
      <div className="sm ctx"><b>{counts.ctx()}</b><span>nodes re-rendered · React Context</span></div>
    </div>
  );
}

export default function App() {
  const [val, setVal] = useState(0);
  const change = () => {
    counts.resetEpoch();
    setVal((v) => v + 1);
  };
  return (
    <div className="wrap">
      <header className="top">
        <h1><span className="atom">⚛️</span> Context vs Prop Drilling</h1>
        <a className="gh" href="https://github.com/dev48v/context-vs-props-drilling" target="_blank" rel="noopener">★ Star on GitHub</a>
      </header>
      <p className="sub">
        Two identical 4-level trees. The left threads a <code>value</code> through <b>every</b> component as a prop; the right
        provides it once via <b>React Context</b> and reads it only at the leaf. Change the value and watch the <b>re-render
        blast radius</b> — and the per-node render counts — diverge.
      </p>
      <div className="controls">
        <button className="btn primary" onClick={change}>change value <span className="badge">{val}</span></button>
        <span className="hint">(each card shows its total render count; flash = it just re-rendered)</span>
      </div>
      <Summary />
      <div className="cols">
        <div className="col">
          <div className="col-h drill">Prop drilling — <code>&lt;A value /&gt; → &lt;B value /&gt; → …</code></div>
          <DA value={val} />
        </div>
        <div className="col">
          <div className="col-h ctx">React Context — <code>&lt;Provider value&gt; … useContext()</code></div>
          <ThemeCtx.Provider value={val}>
            <CA />
          </ThemeCtx.Provider>
        </div>
      </div>
      <div className="tips">
        <b>What you're seeing:</b> with prop drilling, every component on the path <i>receives</i> the changed prop, so all
        four re-render — and each intermediate is cluttered with a <code>value</code> it only passes along. With Context, the
        intermediates take <b>no</b> <code>value</code> prop and are skipped entirely (they're memoized and their props didn't
        change); only the <b>consumer leaf</b> re-renders. Context removes both the boilerplate <i>and</i> the wasted renders on
        the path. <br /><br /><b>The catch:</b> Context re-renders <i>every</i> consumer whenever the provider value changes — so
        a big, frequently-changing context can cause its own over-rendering. Split contexts (or use a selector library) when that bites.
      </div>
      <footer>Real React 19 · render counts are live · <a href="https://dev48v.infy.uk">← dev48v.infy.uk</a></footer>
    </div>
  );
}
