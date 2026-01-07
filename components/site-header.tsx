"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"

export function SiteHeader() {
    const pathname = usePathname()

    const routes = [
        {
            href: "/",
            label: "Dashboard",
        },
        {
            href: "/events",
            label: "Events",
        },
        {
            href: "/settings",
            label: "Settings",
        },
    ]

    return (
        <header className="fixed top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4">
                <Link href="/" className="mr-6 flex items-center space-x-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary ring-1 ring-primary/30">
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <span className="hidden font-bold sm:inline-block bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                        EventFlow
                    </span>
                </Link>
                <nav className="flex items-center space-x-6 text-sm font-medium">
                    {routes.map((route) => (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "relative transition-colors hover:text-foreground/80",
                                pathname === route.href ? "text-foreground" : "text-foreground/60"
                            )}
                        >
                            {route.label}
                            {pathname === route.href && (
                                <motion.div
                                    layoutId="navbar-indicator"
                                    className="absolute -bottom-[21px] left-0 right-0 h-[2px] bg-primary shadow-[0_0_8px_0_rgba(var(--primary),0.5)]"
                                />
                            )}
                        </Link>
                    ))}
                </nav>
                <div className="flex items-center space-x-4">
                    <ThemeToggle />
                </div>
            </div>
        </header>
    )
}
