"use client";

import React from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { Brackets, StatusDot } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";

const SOCIALS = [
	{ href: "https://github.com/lawrenceDegoma", label: "GitHub" },
	{ href: "https://www.linkedin.com/in/lawrencedegoma", label: "LinkedIn" },
	{ href: "mailto:lawrencedegoma02@gmail.com", label: "Email" },
];

/** Inner viewfinder corner ticks, inset over the photo */
const RETICLE = [
	"top-3 left-3 border-t border-l",
	"top-3 right-3 border-t border-r",
	"bottom-3 left-3 border-b border-l",
	"bottom-3 right-3 border-b border-r",
];

function Portrait() {
	return (
		<figure className="relative w-full max-w-[340px] border border-border bg-panel p-2 lg:max-w-[420px] 2xl:max-w-[480px]">
			<Brackets lockOn />
			<div className="relative aspect-[3/4] overflow-hidden bg-bg-deep">
				<Image
					src="/profile.webp"
					alt="Lawrence Degoma"
					fill
					sizes="(max-width: 400px) calc(100vw - 66px), (max-width: 1023px) 322px, (max-width: 1535px) 402px, 462px"
					className="object-cover object-top"
					priority
				/>
				{RETICLE.map((pos) => (
					<span key={pos} aria-hidden className={`absolute size-5 border-accent/80 ${pos}`} />
				))}
				{/* Center crosshair */}
				<span aria-hidden className="absolute left-1/2 top-1/2 h-5 w-px -translate-x-1/2 -translate-y-1/2 bg-accent-2/80" />
				<span aria-hidden className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 bg-accent-2/80" />
			</div>
			<figcaption className="flex items-center justify-between gap-4 px-1 pb-0.5 pt-2.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
				<span>Fig. 01 — Portrait</span>
				<span>CS @ CSULB</span>
			</figcaption>
		</figure>
	);
}

export default function Hero() {
	return (
		<section aria-labelledby="hero-title" className="border-b border-border">
			<div className={CONTAINER}>
				{/* Readout row */}
				<div className="flex flex-col gap-2 pt-6 font-mono text-[11px] uppercase tracking-[0.15em] text-muted sm:flex-row sm:items-center sm:justify-between">
					<p>
						33.7701° N, 118.1937° W <span aria-hidden className="mx-1.5">·</span> Long Beach, CA
					</p>
					<p className="flex items-center gap-2">
						<StatusDot />
						SYS.STATUS: Available for opportunities
					</p>
				</div>

				<div className="grid gap-12 pb-12 pt-12 lg:grid-cols-12 lg:items-center lg:gap-16 lg:pt-16 2xl:pb-16 2xl:pt-20">
					{/* Text first in the DOM, so it also comes first on mobile */}
					<div className="lg:col-span-7">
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

					<div className="flex justify-center lg:col-span-5 lg:justify-end">
						<Portrait />
					</div>
				</div>

				{/* Ruler */}
				<div aria-hidden className="flex items-center gap-4 pb-6 font-mono text-[11px] uppercase tracking-[0.15em]">
					<span className="text-accent">+</span>
					<span className="hud-ruler h-3 flex-1" />
					<span className="text-muted">SYS: Online</span>
				</div>
			</div>
		</section>
	);
}
