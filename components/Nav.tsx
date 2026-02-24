"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Nav.module.css";

export function Nav() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Deals", icon: "🏷️" },
    { href: "/search", label: "Search", icon: "🔍" },
    { href: "/bonhams", label: "Bonhams", icon: "🔨" },
    { href: "/search-web", label: "Web Prices", icon: "🌐" },
    { href: "/inventory", label: "Inventory", icon: "📦" },
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
  ];

  return (
    <nav className={styles.nav}>
      <Link href="/" className={styles.logo}>
        🍷 Burgundy Bidding
      </Link>
      <div className={styles.links}>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`${styles.link} ${
              pathname === link.href ? styles.active : ""
            }`}
          >
            <span className={styles.icon}>{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
