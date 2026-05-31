import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-arth-edge/70 bg-arth-ink/60">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <Image
              src="/logo.svg"
              alt="Arth_Social"
              width={36}
              height={36}
              className="rounded-full ring-1 ring-arth-teal/40"
              unoptimized
            />
            <span className="text-lg font-semibold">
              Arth<span className="gradient-text">_Social</span>
            </span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-arth-mute">
            An adaptive social layer for the internet — Web2-grade experience with
            Web3-native ownership, composability and decentralization.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm text-arth-mute">
            <li><Link href="/" className="hover:text-white">Live feed</Link></li>
            <li><Link href="/discover" className="hover:text-white">Algorithm marketplace</Link></li>
            <li><Link href="/monetize" className="hover:text-white">Monetization</Link></li>
            <li><Link href="/governance" className="hover:text-white">Governance</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Developers</h4>
          <ul className="mt-3 space-y-2 text-sm text-arth-mute">
            <li><span className="text-arth-mute/80">Architecture docs</span></li>
            <li><span className="text-arth-mute/80">@arth-social/sdk</span></li>
            <li><span className="text-arth-mute/80">Smart-contract modules</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-arth-edge/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-arth-mute md:flex-row">
          <p>© {new Date().getFullYear()} Arth_Social. Decentralized & user-owned.</p>
          <p className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulseflow rounded-full bg-arth-teal" />
            <span className="font-medium tracking-wide text-arth-mute">
              Blockchain Data Intelligence Lab
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
