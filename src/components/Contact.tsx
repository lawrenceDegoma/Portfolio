"use client";

import React from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, FileText, Github, Linkedin, Mail } from "lucide-react";
import { BlurFade } from "@/components/ui/blur-fade";
import { Brackets, StatusDot } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";

const EMAIL = "lawrencedegoma02@gmail.com";

const LINKS = [
	{ label: "GitHub", sublabel: "@lawrenceDegoma", href: "https://github.com/lawrenceDegoma", Icon: Github },
	{ label: "LinkedIn", sublabel: "lawrencedegoma", href: "https://www.linkedin.com/in/lawrencedegoma", Icon: Linkedin },
	{ label: "Email", sublabel: EMAIL, href: `mailto:${EMAIL}`, Icon: Mail },
	{ label: "Resume", sublabel: "LawrenceDegomaResume.pdf", href: "/LawrenceDegomaResume.pdf", Icon: FileText },
];

export default function Contact() {
	return (
		<section id="contact" aria-labelledby="contact-title" className="py-24 lg:py-28">
			<div className={CONTAINER}>
				<BlurFade inView className="mb-12 lg:mb-14">
					<div className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">
						<span className="shrink-0">
							04 <span aria-hidden>{"//"}</span> Contact
						</span>
						<span aria-hidden className="h-px flex-1 bg-border" />
					</div>
					<h2 id="contact-title" className="mt-4 text-[clamp(2.5rem,8vw,4rem)] font-semibold leading-[1.02] tracking-tight text-text">
						Let&apos;s Build
						<br />
						<span className="text-accent">Something Great</span>
					</h2>
					<p className="mt-5 max-w-md leading-relaxed text-body">
						Whether you&apos;re looking to hire, collaborate, or just want to talk about sharks — my inbox is always open.
					</p>
				</BlurFade>

				<div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-6">
					<BlurFade inView delay={0.1} className="h-full">
						<div className="relative h-full border border-border bg-panel p-6 sm:p-9">
							<Brackets />
							<p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] text-accent">
								<StatusDot />
								SYS.STATUS: Available
							</p>
							<h3 className="mt-4 text-2xl font-semibold text-text">Open to Opportunities</h3>
							<p className="mt-4 max-w-lg text-sm leading-relaxed text-body">
								I&apos;m looking for a full-time software engineering role. If your team is
								building something interesting, I&apos;d love to hear about it.
							</p>
							<a
								href={`mailto:${EMAIL}`}
								className="mt-8 inline-flex max-w-full items-center gap-2 bg-accent px-4 py-3 font-mono text-xs font-medium text-bg transition-colors hover:bg-text"
							>
								<Mail size={14} aria-hidden className="shrink-0" />
								<span className="truncate">{EMAIL}</span>
								<ArrowRight size={14} aria-hidden className="shrink-0" />
							</a>
						</div>
					</BlurFade>

					<BlurFade inView delay={0.2}>
						<ul className="flex flex-col gap-3">
							{LINKS.map((link) => {
								const isMail = link.href.startsWith("mailto:");
								const isResume = link.href.endsWith(".pdf");
								const Arrow = isResume ? ArrowDown : ArrowUpRight;
								return (
									<li key={link.label}>
										<a
											href={link.href}
											{...(!isMail && { target: "_blank", rel: "noopener noreferrer" })}
											className="group flex items-center gap-4 border border-border-strong bg-panel px-5 py-4 transition-colors hover:border-accent"
										>
											<link.Icon size={20} strokeWidth={1.75} aria-hidden className="shrink-0 text-muted transition-colors group-hover:text-accent group-focus-visible:text-accent" />
											<span className="min-w-0 flex-1">
												<span className="block font-medium text-text">{link.label}</span>
												<span className="mt-1 block truncate font-mono text-[11px] text-muted">{link.sublabel}</span>
											</span>
											<Arrow size={16} aria-hidden className="shrink-0 text-accent" />
										</a>
									</li>
								);
							})}
						</ul>
					</BlurFade>
				</div>
			</div>
		</section>
	);
}
