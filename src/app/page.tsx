"use client";

import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import Hero from "@/components/hero/Hero";
import Footer from "@/components/Footer";

const Navbar = dynamic(() => import("@/components/Navbar"));
const About = dynamic(() => import("@/components/about/About"), {
	loading: () => <div className="py-32" />,
});
const Projects = dynamic(() => import("@/components/projects/Projects"), {
	loading: () => <div className="py-32" />,
});
const Life = dynamic(() => import("@/components/life/Life"), {
	loading: () => <div className="py-32" />,
});
const Contact = dynamic(() => import("@/components/contact/Contact"), {
	loading: () => <div className="py-32" />,
});

export default function Home() {
	return (
		<MotionConfig reducedMotion="user">
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-accent focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:text-bg"
			>
				Skip to content
			</a>
			<Navbar />
			<main id="main" tabIndex={-1} className="min-h-screen bg-bg outline-none">
				<Hero />
				<About />
				<Projects />
				<Life />
				<Contact />
			</main>
			<Footer />
		</MotionConfig>
	);
}
