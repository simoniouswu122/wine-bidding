"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./Nav.module.css";

export function Nav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const links = [
    { href: "/", label: "Deals", icon: "🏷️" },
    { href: "/search", label: "Search", icon: "🔍" },
    { href: "/bids", label: "My Bids", icon: "🔨" },
    { href: "/profile", label: "Profile", icon: "👤" },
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
        {user?.role === "admin" && (
          <Link
            href="/admin"
            className={`${styles.link} ${
              pathname.startsWith("/admin") ? styles.active : ""
            }`}
          >
            <span className={styles.icon}>⚙️</span>
            Admin
          </Link>
        )}
      </div>
      <div className={styles.auth}>
        {user ? (
          <span className={styles.userName}>{user.displayName}</span>
        ) : (
          <Link href="/login" className={styles.signInBtn}>
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}
