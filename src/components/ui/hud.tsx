"use client";

import { motion } from "framer-motion";
import { BlurFade } from "@/components/ui/blur-fade";

const CORNERS = [
	{ pos: "-top-1.5 -left-1.5 border-t border-l", dx: -1, dy: -1 },
	{ pos: "-top-1.5 -right-1.5 border-t border-r", dx: 1, dy: -1 },
	{ pos: "-bottom-1.5 -left-1.5 border-b border-l", dx: -1, dy: 1 },
	{ pos: "-bottom-1.5 -right-1.5 border-b border-r", dx: 1, dy: 1 },
] as const;

/** HUD corner brackets that sit just outside a `relative` panel.
    `lockOn` slides them in from further out once, on mount. */
export function Brackets({ lockOn = false, className = "border-accent" }: { lockOn?: boolean; className?: string }) {
	return (
		<>
			{CORNERS.map(({ pos, dx, dy }) =>
				lockOn ? (
					<motion.span
						key={pos}
						aria-hidden
						initial={{ opacity: 0, x: dx * 14, y: dy * 14 }}
						animate={{ opacity: 1, x: 0, y: 0 }}
						transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
						className={`pointer-events-none absolute size-4 ${pos} ${className}`}
					/>
				) : (
					<span key={pos} aria-hidden className={`pointer-events-none absolute size-4 ${pos} ${className}`} />
				),
			)}
		</>
	);
}

/** Gold status dot with a slow pulse (static under reduced motion). */
export function StatusDot() {
	return <span aria-hidden className="inline-block size-1.5 shrink-0 rounded-full bg-accent-2 animate-status-pulse" />;
}

/** "01 // ABOUT" index line, section title and optional mono subtitle. */
export function SectionHeader({
	index,
	label,
	title,
	subtitle,
	id,
}: {
	index: string;
	label: string;
	title: React.ReactNode;
	subtitle?: string;
	id: string;
}) {
	return (
		<BlurFade inView className="mb-12 lg:mb-16">
			<div className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">
				<span className="shrink-0">
					{index} <span aria-hidden>{"//"}</span> {label}
				</span>
				<span aria-hidden className="h-px flex-1 bg-border" />
			</div>
			<h2 id={id} className="mt-4 text-4xl font-semibold tracking-tight text-text sm:text-5xl">
				{title}
			</h2>
			{subtitle && <p className="mt-3 font-mono text-sm text-muted">{subtitle}</p>}
		</BlurFade>
	);
}
