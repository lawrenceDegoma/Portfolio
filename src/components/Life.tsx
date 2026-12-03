"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { SectionHeader } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";
import { useMediaQuery } from "@/hooks/useMediaQuery";

// 1 column on phones, 2 from sm, 3 from lg, inside the shared container (max 1600px)
const SIZES = "(max-width: 639px) calc(100vw - 48px), (max-width: 1023px) calc(50vw - 48px), (max-width: 1599px) calc(33vw - 48px), 480px";
const IMAGE_WELL = "relative h-[210px] overflow-hidden bg-bg-deep sm:h-auto sm:aspect-[4/3]";

const ROTATE_MS = 5000;

interface LifeImage {
	src: string;
	alt: string;
	position?: string;
}

interface Tile {
	label: string;
	desc: string;
	images: LifeImage[];
	/** Extra delay before the first rotation, so rotating tiles don't change together */
	offsetMs?: number;
}

const TILES: Tile[] = [
	{
		label: "Nature",
		desc: "A good trail fixes most bad days. The farther from the city, the better.",
		images: [
			{ src: "/life/nature-baldy.webp", alt: "Snow-patched ridgeline on Mt. Baldy under a hazy sun", position: "object-[50%_60%]" },
			{
				src: "/life/nature-gorgonio.webp",
				alt: "Lawrence sitting on a rocky ledge on a San Gorgonio trail, looking out over a forested canyon",
				position: "object-[50%_45%]",
			},
		],
	},
	{
		label: "Music",
		desc: "Around 40k Spotify minutes a year, and I play too. There's music on for pretty much everything I do.",
		images: [{ src: "/bg.webp", alt: "Lawrence and friends with guitars, posing for a selfie" }],
	},
	{
		label: "Lifting",
		desc: "Mostly about showing up on the days I don't feel like it.",
		images: [{ src: "/squatrack.webp", alt: "Rows of squat racks in a gym" }],
	},
	{
		label: "Sports",
		desc: "Keeping my body moving keeps my brain thinking.",
		offsetMs: 2500,
		images: [
			{ src: "/life/sports-pickleball.webp", alt: "Pickleball court and net under night lights", position: "object-[50%_40%]" },
			{ src: "/life/sports-basketball.webp", alt: "Basketball on an empty indoor court", position: "object-[50%_60%]" },
		],
	},
	{
		label: "Photography",
		desc: "Learning to frame a shot changed how I think about layout and design.",
		images: [{ src: "/photography.webp", alt: "Weathered steel girders of an elevated rail line against a blue sky" }],
	},
	{
		label: "Travel",
		desc: "New places shake up how I think. I usually come back with more ideas than photos.",
		images: [
			{
				src: "/life/travel-nyc.webp",
				alt: "The Queensboro Bridge at dusk, seen past a wooden bench in New York",
				position: "object-[50%_45%]",
			},
		],
	},
];

/** Crossfades through a tile's photos every 5s. Pauses while hovered,
    focused, off-screen or paused with the tile's pause button. Under reduced motion it never auto-rotates;
    the photo area becomes a button that shows the next photo instead. */
function RotatingImages({
	tile,
	index,
	onIndex,
	paused,
	reduceMotion,
}: {
	tile: Tile;
	index: number;
	onIndex: (i: number) => void;
	paused: boolean;
	reduceMotion: boolean;
}) {
	const ref = useRef<HTMLDivElement & HTMLButtonElement>(null);
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [onScreen, setOnScreen] = useState(false);
	const firstTick = useRef(true);
	const count = tile.images.length;

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
		observer.observe(el);
		return () => observer.disconnect();
	}, [reduceMotion]);

	const running = !reduceMotion && !paused && onScreen && !hovered && !focused;
	useEffect(() => {
		if (!running) return;
		const delay = ROTATE_MS + (firstTick.current ? (tile.offsetMs ?? 0) : 0);
		const timer = setTimeout(() => {
			firstTick.current = false;
			onIndex((index + 1) % count);
		}, delay);
		return () => clearTimeout(timer);
	}, [running, index, count, onIndex, tile.offsetMs]);

	const images = tile.images.map((img, i) => (
		<Image
			key={img.src}
			src={img.src}
			alt={img.alt}
			fill
			sizes={SIZES}
			className={`object-cover ${img.position ?? "object-center"} transition-opacity duration-700 motion-reduce:transition-none ${
				i === index ? "opacity-100" : "opacity-0"
			}`}
		/>
	));

	if (reduceMotion) {
		return (
			<button
				ref={ref}
				type="button"
				onClick={() => onIndex((index + 1) % count)}
				aria-label={`${tile.label}: ${count} photos, showing ${index + 1} of ${count}. Show next photo`}
				className={`block w-full cursor-pointer ${IMAGE_WELL}`}
			>
				{images}
			</button>
		);
	}

	return (
		<div
			ref={ref}
			role="group"
			aria-roledescription="carousel"
			aria-label={`${tile.label}: ${count} photos, ${paused ? "paused" : "rotating"}`}
			tabIndex={0}
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			onFocus={() => setFocused(true)}
			onBlur={() => setFocused(false)}
			className={IMAGE_WELL}
		>
			{images}
		</div>
	);
}

function LifeTile({ tile, number }: { tile: Tile; number: number }) {
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);
	const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
	const multi = tile.images.length > 1;
	const first = tile.images[0];

	return (
		<div className="h-full border border-border bg-panel">
			{multi ? (
				<RotatingImages tile={tile} index={index} onIndex={setIndex} paused={paused} reduceMotion={reduceMotion} />
			) : (
				<div className={IMAGE_WELL}>
					<Image src={first.src} alt={first.alt} fill sizes={SIZES} className={`object-cover ${first.position ?? "object-center"}`} />
				</div>
			)}
			<div className="p-4 sm:p-5">
				<div className="flex items-baseline justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.15em]">
					<h3 className="text-accent">{tile.label}</h3>
					<span className="flex items-center gap-3 text-muted">
						{multi && !reduceMotion && (
							<button
								type="button"
								onClick={() => setPaused((p) => !p)}
								aria-label={`${paused ? "Play" : "Pause"} ${tile.label} photos`}
								className="-m-1.5 p-1.5 transition-colors hover:text-accent"
							>
								{paused ? <Play size={11} aria-hidden /> : <Pause size={11} aria-hidden />}
							</button>
						)}
						{multi && (
							<span aria-hidden className="tracking-[0.3em]">
								{tile.images.map((_, i) => (
									<span key={i} className={i === index ? "text-accent" : undefined}>
										{i === index ? "●" : "○"}
									</span>
								))}
							</span>
						)}
						03.{String(number).padStart(2, "0")}
					</span>
				</div>
				<p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-body">{tile.desc}</p>
			</div>
		</div>
	);
}

export default function Life() {
	return (
		<section id="life" aria-labelledby="life-title" className="border-b border-border py-24 lg:py-28">
			<div className={CONTAINER}>
				<SectionHeader id="life-title" index="03" label="Life" title="Life" subtitle="Outside the terminal" />

				<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 2xl:gap-6">
					{TILES.map((tile, i) => (
						<li key={tile.label}>
							<BlurFade delay={0.04 + i * 0.06} inView className="h-full">
								<LifeTile tile={tile} number={i + 1} />
							</BlurFade>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
