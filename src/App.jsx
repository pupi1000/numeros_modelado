import React, { useMemo, useState, useEffect } from "react";

/* ========= Utils ========= */
const toInt = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : d;
};
const padLeft = (s, n) => s.toString().padStart(n, "0");
const pow10 = (d) => 10 ** d;

/* Middle-square */
function middleSquareNext(x, d) {
  const sq = (BigInt(x) * BigInt(x)).toString();
  const need = Math.max(2 * d, sq.length);
  const s = padLeft(sq, need);
  const start = Math.floor((s.length - d) / 2);
  return Number(s.slice(start, start + d));
}
/* Middle-product */
function middleProductNext(x1, x2, d) {
  const pr = (BigInt(x1) * BigInt(x2)).toString();
  const need = Math.max(2 * d, pr.length);
  const s = padLeft(pr, need);
  const start = Math.floor((s.length - d) / 2);
  return Number(s.slice(start, start + d));
}

/* ========= Tema (persistente y síncrono) ========= */
function useTheme() {
  const getInitial = () => localStorage.getItem("theme") || "light";
  const [theme, setTheme] = useState(getInitial);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === "dark") html.classList.add("dark");
    else html.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggle = () => {
    setTheme((t) => {
      const next = t === "light" ? "dark" : "light";
      const html = document.documentElement;
      if (next === "dark") html.classList.add("dark");
      else html.classList.remove("dark");
      localStorage.setItem("theme", next);
      return next;
    });
  };

  return { theme, toggle };
}

/* ========= Navbar ========= */
function Navbar({ current, setCurrent, theme, toggleTheme }) {
  return (
    <nav className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800">
      <div className="w-full px-4 md:px-8 lg:px-10 py-3 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {[
            ["pseudo", "Pseudoaleatorios"],
            ["random", "Aleatorios"],
          ].map(([key, text]) => (
            <button
              key={key}
              onClick={() => setCurrent(key)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                current === key
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
        {/* ⬇️ AQUI el fix: usar toggleTheme */}
        <button
          onClick={toggleTheme}
          className="px-4 py-2 rounded-lg font-medium bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 transition"
        >
          {theme === "light" ? "🌙 Modo oscuro" : "☀️ Modo claro"}
        </button>
      </div>
    </nav>
  );
}

/* ========= Tabla ========= */
function Table({ rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr>
            <th className="px-4 py-3 text-left font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">i</th>
            <th className="px-4 py-3 text-left font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">Operación</th>
            <th className="px-4 py-3 text-left font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">xᵢ</th>
            <th className="px-4 py-3 text-left font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">rᵢ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              className={`border-b border-slate-200 dark:border-slate-700 ${
                i % 2 ? "bg-white dark:bg-slate-800" : "bg-slate-50 dark:bg-slate-800/50"
              } hover:bg-indigo-50/60 dark:hover:bg-slate-700/50`}
            >
              <td className="px-4 py-3">{r.i}</td>
              <td className="px-4 py-3">{r.op}</td>
              <td className="px-4 py-3">{r.xi}</td>
              <td className="px-4 py-3 font-mono text-indigo-700 dark:text-emerald-300">{r.ri}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ========= Input ========= */
const InputField = ({ label, value, onChange, type = "number" }) => (
  <label className="flex flex-col gap-1.5 text-sm">
    <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
    <input
      className="h-12 px-4 rounded-xl border outline-none w-full text-base
                 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100
                 border-slate-300 dark:border-slate-600
                 focus:ring-2 focus:ring-indigo-400 dark:focus:ring-indigo-500
                 focus:border-indigo-400 dark:focus:border-indigo-500 transition"
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </label>
);

/* ========= Pseudo ========= */
function PseudoApp() {
  const initial = { x0: 13, a: 5, c: 1, m: 16, n: 10, d: 4, x1: 1234, x2: 5678 };
  const [tab, setTab] = useState("lineal");
  const [form, setForm] = useState(initial); // inputs visibles
  const [cfg, setCfg] = useState(initial);   // parámetros congelados

  const rows = useMemo(() => {
    const out = [];
    const n = Math.max(1, toInt(cfg.n, 10));

    if (tab === "lineal" || tab === "multiplicativo") {
      let xi = toInt(cfg.x0, 1);
      const a = toInt(cfg.a, 5);
      const m = Math.max(2, toInt(cfg.m, 16));
      const c = tab === "lineal" ? toInt(cfg.c, 1) : 0;
      for (let i = 1; i <= n; i++) {
        const next = (a * xi + c) % m;
        out.push({ i, op: tab === "lineal" ? `x${i} = (${a}·${xi} + ${c}) mod ${m}` : `x${i} = (${a}·${xi}) mod ${m}`, xi: next, ri: (next / m).toFixed(12) });
        xi = next;
      }
    } else if (tab === "cuadrado") {
      const d = Math.max(2, toInt(cfg.d, 4));
      const m = pow10(d);
      let xi = toInt(cfg.x0, 13);
      for (let i = 1; i <= n; i++) {
        const next = middleSquareNext(xi, d);
        const sq = (BigInt(xi) * BigInt(xi)).toString();
        out.push({ i, op: `${xi}² → ${padLeft(sq, Math.max(2 * d, sq.length))}`, xi: next, ri: (next / m).toFixed(12) });
        xi = next;
      }
    } else { // producto
      const d = Math.max(2, toInt(cfg.d, 4));
      const m = pow10(d);
      let x1 = toInt(cfg.x1, 1234);
      let x2 = toInt(cfg.x2, 5678);
      for (let i = 1; i <= n; i++) {
        const prod = (BigInt(x1) * BigInt(x2)).toString();
        const next = middleProductNext(x1, x2, d);
        out.push({ i, op: `${x1}·${x2} → ${padLeft(prod, Math.max(2 * d, prod.length))}`, xi: next, ri: (next / m).toFixed(12) });
        x1 = x2; x2 = next;
      }
    }
    return out;
  }, [cfg, tab]);

  const generar = () => setCfg({ ...form });               // NO cambia semilla
  const limpiar  = () => { setForm(initial); setCfg(initial); }; // limpia todo
  const actualizarSemilla = () => {                         // cambia semillas SOLO en inputs
    if (tab === "lineal" || tab === "multiplicativo") {
      const m = Math.max(2, toInt(form.m, 16));
      setForm((f) => ({ ...f, x0: Math.floor(Math.random() * m) }));
    } else if (tab === "cuadrado") {
      const d = Math.max(2, toInt(form.d, 4));
      setForm((f) => ({ ...f, x0: Math.floor(Math.random() * pow10(d)) }));
    } else {
      const d = Math.max(2, toInt(form.d, 4));
      const mm = pow10(d);
      setForm((f) => ({ ...f, x1: Math.floor(Math.random() * mm), x2: Math.floor(Math.random() * mm) }));
    }
  };

  return (
    <section className="w-full rounded-2xl shadow-lg border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 p-6 md:p-8 animate-fade-in">
      <h2 className="text-xl md:text-2xl font-semibold mb-6 text-indigo-600 dark:text-indigo-300">
        Generador de Números <span className="underline decoration-indigo-400/60">Pseudoaleatorios</span>
      </h2>

      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          ["lineal", "Lineal"],
          ["multiplicativo", "Multiplicativo"],
          ["cuadrado", "Cuadrado Medio"],
          ["producto", "Producto Medio"],
        ].map(([v, label]) => (
          <button key={v} onClick={() => setTab(v)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
              tab === v
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                : "bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500"
            }`}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {tab === "producto" ? (
          <>
            <InputField label="x₁ (semilla)" value={form.x1} onChange={(v) => setForm((f) => ({ ...f, x1: v }))} />
            <InputField label="x₂ (semilla)" value={form.x2} onChange={(v) => setForm((f) => ({ ...f, x2: v }))} />
            <InputField label="d (dígitos)" value={form.d} onChange={(v) => setForm((f) => ({ ...f, d: v }))} />
            <InputField label="Cantidad" value={form.n} onChange={(v) => setForm((f) => ({ ...f, n: v }))} />
          </>
        ) : tab === "cuadrado" ? (
          <>
            <InputField label="x₀ (semilla)" value={form.x0} onChange={(v) => setForm((f) => ({ ...f, x0: v }))} />
            <InputField label="d (dígitos)" value={form.d} onChange={(v) => setForm((f) => ({ ...f, d: v }))} />
            <InputField label="Cantidad" value={form.n} onChange={(v) => setForm((f) => ({ ...f, n: v }))} />
          </>
        ) : (
          <>
            <InputField label="x₀ (semilla)" value={form.x0} onChange={(v) => setForm((f) => ({ ...f, x0: v }))} />
            <InputField label="a (constante)" value={form.a} onChange={(v) => setForm((f) => ({ ...f, a: v }))} />
            {tab === "lineal" && (
              <InputField label="c (incremento)" value={form.c} onChange={(v) => setForm((f) => ({ ...f, c: v }))} />
            )}
            <InputField label="m (módulo)" value={form.m} onChange={(v) => setForm((f) => ({ ...f, m: v }))} />
            <InputField label="Cantidad" value={form.n} onChange={(v) => setForm((f) => ({ ...f, n: v }))} />
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-6 border-t border-slate-200 dark:border-slate-700 pt-6">
        <button className="px-5 py-2.5 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition" onClick={generar}>Generar</button>
        <button className="px-5 py-2.5 rounded-xl text-sm font-medium bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 transition" onClick={limpiar}>Limpiar</button>
        <button className="px-5 py-2.5 rounded-xl text-sm font-medium bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 transition" onClick={actualizarSemilla}>Actualizar (semilla)</button>
      </div>

      {rows.length ? (
        <Table rows={rows} />
      ) : (
        <div className="rounded-xl border p-4 text-sm bg-slate-50 border-slate-200 dark:bg-black/40 dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">Los resultados aparecerán aquí…</p>
        </div>
      )}

      <p className="text-xs mt-3 text-slate-500 dark:text-slate-400">
        Nota: rᵢ = xᵢ / m (para cuadrado/producto medio usamos m = 10ᵈ).
      </p>
    </section>
  );
}

/* ========= Aleatorios (Math.random) ========= */
function RandomApp() {
  const [form, setForm] = useState({ count: 10, min: 0, max: 1, integers: false, unique: false });
  const [nums, setNums] = useState([]);

  const generar = () => {
    const c = Math.min(10000, Math.max(1, toInt(form.count, 10)));
    const lo = Number(form.min);
    const hi = Number(form.max);
    const out = [];

    if (form.unique && form.integers) {
      const L = Math.ceil(Math.min(lo, hi));
      const H = Math.floor(Math.max(lo, hi));
      const size = H - L + 1;
      const pool = [];
      for (let v = L; v <= H; v++) pool.push(v);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      for (let i = 0; i < Math.min(c, size); i++) out.push(pool[i]);
    } else {
      for (let i = 0; i < c; i++) {
        const u = Math.random();
        const v = lo + u * (hi - lo);
        out.push(form.integers ? Math.round(v) : Number(v.toFixed(12)));
      }
      if (form.unique) {
        const seen = new Set();
        const uniq = [];
        for (const x of out) {
          const k = String(x);
          if (!seen.has(k)) { seen.add(k); uniq.push(x); }
        }
        out.length = 0;
        out.push(...uniq);
      }
    }
    setNums(out);
  };

  return (
    <section className="w-full rounded-2xl shadow-lg border bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 p-6 md:p-8 animate-fade-in">
      <h2 className="text-xl md:text-2xl font-semibold mb-6 text-indigo-600 dark:text-indigo-300">
        Generador de Números <span className="underline decoration-indigo-400/60">Aleatorios</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <InputField label="Cantidad" value={form.count} onChange={(v) => setForm({ ...form, count: v })} />
        <InputField label="Mínimo" value={form.min} onChange={(v) => setForm({ ...form, min: v })} />
        <InputField label="Máximo" value={form.max} onChange={(v) => setForm({ ...form, max: v })} />
        <div className="flex flex-col gap-2 justify-center">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.integers} onChange={(e) => setForm({ ...form, integers: e.target.checked })}
                   className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"/>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Enteros</span>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.unique} onChange={(e) => setForm({ ...form, unique: e.target.checked })}
                   className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"/>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Sin repetidos</span>
          </label>
        </div>
      </div>

      <div className="flex gap-3 mb-6 border-t border-slate-200 dark:border-slate-700 pt-6">
        <button className="px-5 py-2.5 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition" onClick={generar}>Generar</button>
        <button className="px-5 py-2.5 rounded-xl text-sm font-medium bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 transition" onClick={() => setNums([])}>Limpiar</button>
      </div>

      {nums.length ? (
        <div className="rounded-xl border p-4 text-sm break-words bg-slate-50 border-slate-200 dark:bg-black/40 dark:border-slate-700 min-h-16">
          <p className="font-mono text-indigo-700 dark:text-emerald-300">{nums.join(", ")}</p>
        </div>
      ) : (
        <div className="rounded-xl border p-4 text-sm break-words bg-slate-50 border-slate-200 dark:bg-black/40 dark:border-slate-700 min-h-16 flex items-center">
          <p className="text-slate-500 dark:text-slate-400">Los resultados aparecerán aquí…</p>
        </div>
      )}
    </section>
  );
}

/* ========= App ========= */
export default function App() {
  const [screen, setScreen] = useState("pseudo");
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <Navbar current={screen} setCurrent={setScreen} theme={theme} toggleTheme={toggle} />
      <main className="w-full px-4 md:px-8 lg:px-10 py-8 md:py-12">
        <h1 className="text-center font-extrabold mb-8 text-indigo-600 dark:text-indigo-300 text-3xl md:text-4xl tracking-tight">
          Generadores de Números
        </h1>
        <div className="grid gap-8">
          {screen === "pseudo" ? <PseudoApp /> : <RandomApp />}
        </div>
      </main>
    </div>
  );
}
