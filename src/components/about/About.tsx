"use client";

import { useState, type ReactNode } from "react";
import { BlurFade } from "@/components/ui/blur-fade";
import { SectionHeader } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";
import Loadout from "./Loadout";

const STATS = [
	{ value: "4+", label: "Projects Shipped" },
	{ value: "3+", label: "Years Coding" },
	{ value: "CSULB", label: "CS Degree" },
];

/** A project name in the bio: hover previews it on the board, click pins it */
function ProjectRef({
	id,
	pinned,
	onHover,
	onPin,
	children,
}: {
	id: string;
	pinned: string | null;
	onHover: (id: string | null) => void;
	onPin: (id: string | null) => void;
	children: ReactNode;
}) {
	return (
		<button
			type="button"
			aria-pressed={pinned === id}
			onPointerEnter={(e) => e.pointerType === "mouse" && onHover(id)}
			onPointerLeave={() => onHover(null)}
			onFocus={() => onHover(id)}
			onBlur={() => onHover(null)}
			onClick={() => {
				onHover(null);
				onPin(pinned === id ? null : id);
			}}
			className="cursor-pointer border-b border-dashed border-accent font-semibold text-text transition-colors hover:text-accent"
		>
			{children}
		</button>
	);
}

export default function About() {
	// Shared with the bio, so project names in the text light the board too
	const [hover, setHover] = useState<string | null>(null);
	const [pinned, setPinned] = useState<string | null>(null);
	const board = { pinned, onHover: setHover, onPin: setPinned };

	return (
		<section id="about" aria-labelledby="about-title" className="border-b border-border py-24 lg:py-28">
			<div className={CONTAINER}>
				<SectionHeader id="about-title" index="01" label="About" title="About" subtitle="Engineer profile · what I use, and where I've used it" />

				<div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-14">
					{/* Bio + stats */}
					<BlurFade inView delay={0.05} className="lg:col-span-5">
						<h3 className="text-xl font-semibold text-text">The Engineer</h3>
						<div className="mt-5 max-w-[62ch] space-y-5 text-[15px] leading-[1.75] text-body 2xl:text-base">
							<p>
								I study Computer Science at <strong className="font-semibold text-text">Cal State Long Beach</strong>. Most of my
								projects start the same way: something small bugs me and I can&apos;t stop thinking about how to fix it. Finding
								parking on campus was a daily headache, so my friends and I built <ProjectRef id="sharkpark" {...board}>SharkPark</ProjectRef>.
								Interview prep is easier to stick with when you&apos;re not doing it alone, so I built{" "}
								<ProjectRef id="branch" {...board}>Branch</ProjectRef>.
							</p>
							<p>
								I like the space where <strong className="font-semibold text-text">design and engineering</strong> meet: working out
								how something should feel to use, then doing the work to make it hold up. So far that&apos;s taken me through
								full-stack web apps, computer vision, a Raspberry Pi photobooth, and a couple of Chrome extensions.
							</p>
							<p>
								Right now I&apos;m looking for a full-time engineering role, ideally on a team where I&apos;d learn a lot from the
								people around me and work on <strong className="font-semibold text-text">things people actually use</strong>.
							</p>
						</div>

						<dl className="mt-10 grid max-w-[62ch] grid-cols-3 border-l border-t border-border">
							{STATS.map((stat) => (
								<div key={stat.label} className="flex flex-col-reverse border-b border-r border-border p-4 sm:p-5">
									<dt className="mt-2 font-mono text-[10px] uppercase leading-snug tracking-[0.15em] text-muted">{stat.label}</dt>
									<dd className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{stat.value}</dd>
								</div>
							))}
						</dl>
					</BlurFade>

					{/* The Stack, as a patch board */}
					<BlurFade inView delay={0.15} className="lg:col-span-7">
						<Loadout hover={hover} pinned={pinned} onHover={setHover} onPin={setPinned} />
					</BlurFade>
				</div>
			</div>
		</section>
	);
}
