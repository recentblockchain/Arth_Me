const PILLARS = [
  ["Unified identity", "Multi-chain DIDs + ZK proofs. Wallet-agnostic, portable, private."],
  ["Dynamic reputation", "On-chain + off-chain signals → one programmable profile."],
  ["AI-native feeds", "A personal agent curates, filters spam & negotiates for you."],
  ["Continuous earnings", "Per-second streaming value, not discrete payouts."],
];

export function Hero() {
  return (
    <section className="card mb-6 overflow-hidden p-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">Web3-native</span>
        <span className="chip">Decentralized</span>
        <span className="chip">User-owned</span>
      </div>
      <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">
        An <span className="gradient-text">adaptive social layer</span> for the
        internet.
      </h1>
      <p className="mt-3 max-w-2xl text-arth-mute">
        Arth_Social blends a Web2-grade experience with Web3-native ownership and
        composability — foundational infrastructure for the next era of social
        networking.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map(([title, desc]) => (
          <div key={title} className="rounded-xl border border-arth-edge bg-arth-ink/40 p-4">
            <p className="text-sm font-semibold text-white">{title}</p>
            <p className="mt-1 text-xs text-arth-mute">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
