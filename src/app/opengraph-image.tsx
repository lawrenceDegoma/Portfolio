import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Lawrence Degoma — Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TAGLINE = "I build real tools that solve real problems — from crowdsourced parking apps to computer vision HUDs.";

// Satori needs TTF/OTF, so ask Google Fonts for exactly the glyphs we render.
// Falls back to the built-in font if the request fails (e.g. offline build).
async function loadFont(family: string, weight: number, text: string) {
	try {
		const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
		const css = await (await fetch(url)).text();
		const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
		if (!src) return null;
		const res = await fetch(src);
		return res.ok ? await res.arrayBuffer() : null;
	} catch {
		return null;
	}
}

export default async function OpengraphImage() {
	const [photo, bold, regular, mono] = await Promise.all([
		readFile(join(process.cwd(), "src/assets/og-photo.jpg")),
		loadFont("Geist", 600, "LawrenceDegoma"),
		loadFont("Geist", 400, TAGLINE),
		loadFont("JetBrains Mono", 400, "SOFTWARE ENGINEER · CSULB"),
	]);
	const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

	const fonts = [
		bold && { name: "Geist", data: bold, weight: 600 as const },
		regular && { name: "Geist", data: regular, weight: 400 as const },
		mono && { name: "Mono", data: mono, weight: 400 as const },
	].filter((f): f is NonNullable<typeof f> => Boolean(f));

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: "0 96px",
					background: "#080D15",
					fontFamily: "Geist",
					color: "#EEF5FF",
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
					<div style={{ display: "flex", fontFamily: "Mono", fontSize: 24, letterSpacing: 4, color: "#6CC7FF", marginBottom: 28 }}>
						SOFTWARE ENGINEER · CSULB
					</div>
					<div style={{ display: "flex", flexDirection: "column", fontSize: 108, fontWeight: 600, lineHeight: 0.95, letterSpacing: -4 }}>
						<span>Lawrence</span>
						<span>Degoma</span>
					</div>
					<div style={{ display: "flex", width: 48, height: 3, background: "#6CC7FF", marginTop: 36 }} />
					<div style={{ display: "flex", fontSize: 30, lineHeight: 1.4, color: "#C5D3E6", marginTop: 28 }}>
						{TAGLINE}
					</div>
				</div>

				<div style={{ display: "flex", position: "relative", padding: 10, border: "1px solid #22324A", background: "#0E1521" }}>
					{[
						{ top: -8, left: -8, borderTop: "2px solid #6CC7FF", borderLeft: "2px solid #6CC7FF" },
						{ top: -8, right: -8, borderTop: "2px solid #6CC7FF", borderRight: "2px solid #6CC7FF" },
						{ bottom: -8, left: -8, borderBottom: "2px solid #6CC7FF", borderLeft: "2px solid #6CC7FF" },
						{ bottom: -8, right: -8, borderBottom: "2px solid #6CC7FF", borderRight: "2px solid #6CC7FF" },
					].map((corner, i) => (
						<div key={i} style={{ position: "absolute", width: 24, height: 24, ...corner }} />
					))}
					<div style={{ display: "flex", width: 300, height: 400, overflow: "hidden" }}>
						<img src={photoSrc} alt="" width={300} height={400} style={{ objectFit: "cover", objectPosition: "top" }} />
					</div>
				</div>
			</div>
		),
		{ ...size, fonts: fonts.length ? fonts : undefined },
	);
}
