"use client";

import React from "react";
import { BlurFade } from "@/components/ui/blur-fade";
import { Brackets, SectionHeader } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";

const SKILLS = [
	{ category: "Languages", items: ["Python", "Swift", "C++", "JavaScript", "TypeScript", "C"] },
	{ category: "Frameworks & Libraries", items: ["OpenCV", "MediaPipe", "React", "Node.js", "Tailwind", "Firebase"] },
	{ category: "Operating Systems", items: ["MacOS", "Linux"] },
	{ category: "Domains", items: ["Human-Machine Interfaces (HMI)", "Real-Time Interaction Systems", "Computer Vision", "Platform Engineering"] },
];

const STATS = [
	{ value: "4+", label: "Projects Shipped" },
	{ value: "3+", label: "Years Coding" },
	{ value: "CSULB", label: "CS Degree" },
];

export default function About() {
	return (
		<section id="about" aria-labelledby="about-title" className="border-b border-border py-24 lg:py-28">
			<div className={CONTAINER}>
				<SectionHeader id="about-title" index="01" label="About" title="About" />

				<div className="grid gap-14 lg:grid-cols-12 lg:gap-16 xl:gap-24">
					{/* Bio + stats */}
					<BlurFade inView delay={0.05} className="lg:col-span-7">
						<h3 className="text-xl font-semibold text-text">The Engineer</h3>
						<div className="mt-5 max-w-[68ch] space-y-5 text-[15px] leading-[1.75] text-body 2xl:text-base">
							<p>
								I study Computer Science at <strong className="font-semibold text-text">Cal State Long Beach</strong>. Most of my
								projects start the same way: something small bugs me and I can&apos;t stop thinking about how to fix it.
								Finding parking on campus was a daily headache, so my friends and I built SharkPark. Interview prep is easier to stick
								with when you&apos;re not doing it alone, so I built Branch.
							</p>
							<p>
								I like the space where <strong className="font-semibold text-text">design and engineering</strong> meet:
								working out how something should feel to use, then doing the work to make it hold up. So far that&apos;s
								taken me through full-stack web apps, computer vision, a Raspberry Pi photobooth, and a couple of
								Chrome extensions.
							</p>
							<p>
								Right now I&apos;m looking for a full-time engineering role, ideally on a team where I&apos;d learn
								a lot from the people around me and work on <strong className="font-semibold text-text">things people actually use</strong>.
							</p>
						</div>

						<dl className="mt-10 grid max-w-[68ch] grid-cols-3 border-l border-t border-border">
							{STATS.map((stat) => (
								<div key={stat.label} className="flex flex-col-reverse border-b border-r border-border p-4 sm:p-5">
									<dt className="mt-2 font-mono text-[10px] uppercase leading-snug tracking-[0.15em] text-muted">{stat.label}</dt>
									<dd className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{stat.value}</dd>
								</div>
							))}
						</dl>
					</BlurFade>

					{/* The Stack */}
					<BlurFade inView delay={0.15} className="lg:col-span-5 lg:pt-2">
						<div className="relative border border-border bg-panel p-6 sm:p-7">
							<Brackets />
							<div className="flex items-baseline justify-between gap-4">
								<h3 className="text-xl font-semibold text-text">The Stack</h3>
								<span aria-hidden className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">skills.cfg</span>
							</div>
							<div className="mt-6 space-y-6">
								{SKILLS.map((group) => (
									<div key={group.category}>
										<h4 className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">{group.category}</h4>
										<ul className="flex flex-wrap gap-1.5">
											{group.items.map((item) => (
												<li key={item} className="border border-border px-2 py-1 font-mono text-xs text-body">
													{item}
												</li>
											))}
										</ul>
									</div>
								))}
							</div>
						</div>
					</BlurFade>
				</div>
			</div>
		</section>
	);
}
