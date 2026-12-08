"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { CONTAINER } from "@/components/ui/container";

const NAV_LINKS = [
	{ index: "01", label: "About", href: "#about" },
	{ index: "02", label: "Projects", href: "#projects" },
	{ index: "03", label: "Life", href: "#life" },
	{ index: "04", label: "Contact", href: "#contact" },
];

export default function Navbar() {
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState<string | null>(null);

	// Scroll-spy. Sections are lazy-loaded, so look them up on every
	// (rAF-throttled) scroll instead of observing them once at mount.
	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const line = window.innerHeight * 0.4;
			let current: string | null = null;
			for (const { href } of NAV_LINKS) {
				const el = document.getElementById(href.slice(1));
				if (el && el.getBoundingClientRect().top <= line) current = href;
			}
			const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
			if (atBottom) current = NAV_LINKS[NAV_LINKS.length - 1].href;
			setActive(current);
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		// The page grows as lazy sections load in: without this, a page that was
		// short on first check stays "at the bottom" and lights Contact at the top.
		const ro = new ResizeObserver(onScroll);
		ro.observe(document.body);
		return () => {
			ro.disconnect();
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, []);

	// Close the mobile menu on Escape
	useEffect(() => {
		if (!open) return;
		const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [open]);

	return (
		<nav aria-label="Primary" className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-sm">
			<div className={`${CONTAINER} flex h-16 items-center justify-between`}>
				<a
					href="#top"
					aria-label="Lawrence Degoma, back to top"
					className="flex items-center gap-3 py-2 font-mono text-xs font-medium uppercase tracking-[0.2em] text-text"
				>
					<span aria-hidden className="size-2 rotate-45 bg-accent-2" />
					Lawrence Degoma
				</a>

				{/* Desktop nav */}
				<div className="hidden items-center gap-7 md:flex">
					<ul className="flex items-center gap-6">
						{NAV_LINKS.map((link) => {
							const isActive = active === link.href;
							return (
								<li key={link.href}>
									<a
										href={link.href}
										aria-current={isActive ? "location" : undefined}
										className={`relative flex items-center gap-2 py-3 font-mono text-xs transition-colors ${
											isActive ? "text-text" : "text-muted hover:text-text"
										}`}
									>
										<span className="text-accent">{link.index}</span>
										{link.label}
										{isActive && (
											<motion.span
												layoutId="nav-active"
												aria-hidden
												transition={{ type: "spring", stiffness: 420, damping: 36 }}
												className="absolute inset-x-0 bottom-1.5 h-px bg-accent"
											/>
										)}
									</a>
								</li>
							);
						})}
					</ul>
					<a
						href="#contact"
						className="border border-accent px-3.5 py-2 font-mono text-xs text-accent transition-colors hover:bg-accent hover:text-bg"
					>
						Hire Me
					</a>
				</div>

				{/* Mobile toggle */}
				<button
					type="button"
					aria-label={open ? "Close menu" : "Open menu"}
					aria-expanded={open}
					aria-controls="mobile-menu"
					className="-mr-1 flex size-11 items-center justify-center border border-border-strong text-text transition-colors hover:border-accent hover:text-accent md:hidden"
					onClick={() => setOpen(!open)}
				>
					{open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
				</button>
			</div>

			{/* Mobile menu */}
			<AnimatePresence>
				{open && (
					<motion.div
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: "auto" }}
						exit={{ opacity: 0, height: 0 }}
						id="mobile-menu"
						className="overflow-hidden border-t border-border bg-bg md:hidden"
					>
						<ul className={`${CONTAINER} py-3`}>
							{NAV_LINKS.map((link) => {
								const isActive = active === link.href;
								return (
									<li key={link.href}>
										<a
											href={link.href}
											aria-current={isActive ? "location" : undefined}
											onClick={() => setOpen(false)}
											className={`flex items-center gap-3 border-b border-border py-3.5 font-mono text-sm transition-colors ${
												isActive ? "text-text" : "text-muted hover:text-text"
											}`}
										>
											<span className="text-accent">{link.index}</span>
											{link.label}
											{isActive && <span aria-hidden className="ml-auto h-px w-6 bg-accent" />}
										</a>
									</li>
								);
							})}
						</ul>
						<div className={`${CONTAINER} pb-5 pt-2`}>
							<a
								href="#contact"
								onClick={() => setOpen(false)}
								className="inline-flex border border-accent px-4 py-3 font-mono text-sm text-accent"
							>
								Hire Me
							</a>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</nav>
	);
}
