import { CONTAINER } from "@/components/ui/container";

export default function Footer() {
	return (
		<footer className="border-t border-border bg-bg-deep py-8">
			<div className={`${CONTAINER} flex flex-col gap-3 font-mono text-[11px] text-muted md:flex-row md:items-center md:justify-between`}>
				<p>
					Designed &amp; Built by Lawrence Degoma <span aria-hidden>·</span>{" "}
					<span suppressHydrationWarning>{new Date().getFullYear()}</span>
				</p>
				<p>34.1425° N, 118.2551° W</p>
				<p>Built with Next.js, Tailwind CSS, Framer Motion</p>
			</div>
		</footer>
	);
}
