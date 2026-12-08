import { SectionHeader } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";
import Uplink from "./Uplink";

export default function Contact() {
	return (
		<section id="contact" aria-labelledby="contact-title" className="py-24 lg:py-28">
			<div className={CONTAINER}>
				<SectionHeader id="contact-title" index="04" label="Contact" title="Contact" subtitle="Open channel · pick how you want to reach me" />
				<Uplink />
			</div>
		</section>
	);
}
