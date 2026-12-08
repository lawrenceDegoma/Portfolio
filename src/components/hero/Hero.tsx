"use client";

import { useSyncExternalStore } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { StatusDot } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";
import LockOn from "./LockOn";
import styles from "./Hero.module.css";

const SOCIALS = [
	{ href: "https://github.com/lawrenceDegoma", label: "GitHub" },
	{ href: "https://www.linkedin.com/in/lawrencedegoma", label: "LinkedIn" },
	{ href: "mailto:lawrencedegoma02@gmail.com", label: "Email" },
];

const clockFormat = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" });
const subscribeClock = (onChange: () => void) => {
	const id = setInterval(onChange, 15_000);
	return () => clearInterval(id);
};

/** Local time in Glendale. Empty on the server, so it never mismatches on hydration. */
function GlendaleTime() {
	const time = useSyncExternalStore(subscribeClock, () => clockFormat.format(new Date()), () => "");
	if (!time) return null;
	return (
		<>
			<span aria-hidden className="mx-1.5">
				·
			</span>
			<span>{time} PT</span>
		</>
	);
}

export default function Hero() {
	return (
		<section aria-labelledby="hero-title" className={`${styles.hero} border-b border-border`}>
			<div className={`${CONTAINER} relative z-[1]`}>
				{/* Readout row */}
				<div className="flex flex-col gap-2 pt-6 font-mono text-[11px] uppercase tracking-[0.15em] text-muted sm:flex-row sm:items-center sm:justify-between">
					<p>
						34.1425° N, 118.2551° W <span aria-hidden className="mx-1.5">·</span> Glendale, CA
						<GlendaleTime />
					</p>
					<p className="flex items-center gap-2">
						<StatusDot />
						SYS.STATUS: Available for opportunities
					</p>
				</div>

				<div className="grid gap-12 pb-12 pt-12 lg:grid-cols-12 lg:items-center lg:gap-16 lg:pt-16 2xl:pb-16 2xl:pt-20">
					{/* Text first in the DOM, so it also comes first on mobile */}
					<div className="lg:col-span-6">
						<p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
							Software Engineer <span aria-hidden className="mx-1">{"//"}</span> CS @ CSULB
						</p>

						{/* No entrance animation on the hero text: the headline is the LCP
						    element, and the bio and CTAs should be readable before hydration. */}
						<h1
							id="hero-title"
							className="mt-5 text-[clamp(3.5rem,12vw,6rem)] 2xl:text-[7.5rem] font-semibold leading-[0.95] tracking-[-0.035em] text-text"
						>
							<span className="block">Lawrence</span>
							<span className="block">Degoma</span>
						</h1>

						<span aria-hidden className="mt-7 block h-0.5 w-10 bg-accent" />

						<p className="mt-6 max-w-[34rem] text-base leading-relaxed text-body 2xl:text-lg">
							I&apos;m a CS student at CSULB who likes building things for the people around me: a parking app for my campus, an app for grinding LeetCode with friends, and a HUD I can control with my hands.
						</p>

						<div className="mt-8 flex flex-wrap gap-3">
							<a
								href="/LawrenceDegomaResume.pdf"
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-2 bg-accent px-4 py-3 font-mono text-xs font-medium text-bg transition-colors hover:bg-text"
							>
								Resume.pdf <ArrowDown size={14} aria-hidden />
							</a>
							<a
								href="#contact"
								className="inline-flex items-center gap-2 border border-border-strong px-4 py-3 font-mono text-xs font-medium text-text transition-colors hover:border-accent hover:text-accent"
							>
								Contact <ArrowRight size={14} aria-hidden />
							</a>
						</div>

						<ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs">
							{SOCIALS.map((link) => {
								const external = !link.href.startsWith("mailto:");
								return (
									<li key={link.label}>
										<a
											href={link.href}
											{...(external && { target: "_blank", rel: "noopener noreferrer" })}
											className="inline-flex items-center gap-1 py-2 text-muted transition-colors hover:text-accent"
										>
											{link.label} <ArrowUpRight size={13} aria-hidden />
										</a>
									</li>
								);
							})}
						</ul>
					</div>

					<div className="lg:col-span-6">
						<LockOn />
					</div>
				</div>

				{/* Ruler */}
				<div className="flex items-center gap-4 pb-6 font-mono text-[11px] uppercase tracking-[0.15em]">
					<span aria-hidden className="text-accent">
						+
					</span>
					<span aria-hidden className="hud-ruler h-3 flex-1" />
					<a href="#about" className="inline-flex items-center gap-2 py-2 text-muted transition-colors hover:text-accent">
						Scroll <ArrowDown aria-hidden size={13} className={`${styles.cue} text-accent`} /> 01 About
					</a>
				</div>
			</div>
		</section>
	);
}
