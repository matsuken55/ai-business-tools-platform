import Link from "next/link";

const navItems = [
  { href: "/tools", label: "無料ツール" },
  { href: "/about", label: "サービス説明" },
  { href: "/request", label: "制作相談" },
  { href: "/admin", label: "管理" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/92 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="text-lg font-bold tracking-[0] text-ink">
          仕事のムダ診断ラボ
        </Link>
        <nav className="flex flex-wrap gap-2 text-sm text-muted">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
