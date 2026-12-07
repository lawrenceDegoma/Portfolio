import { SectionHeader } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";
import LifeMap from "./LifeMap";

export default function Life() {
	return (
		<section id="life" aria-labelledby="life-title" className="border-b border-border py-24 lg:py-28">
			<div className={CONTAINER}>
				<SectionHeader id="life-title" index="03" label="Life" title="Life" subtitle="Outside the terminal · what makes me, mapped" />
				<LifeMap />
			</div>
		</section>
	);
}
