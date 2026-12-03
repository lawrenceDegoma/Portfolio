/** The one page width used by the nav, every section and the footer. */
export const CONTAINER = "mx-auto w-full max-w-[1600px] px-6 md:px-10 xl:px-16";

export function Container({ className = "", children }: { className?: string; children: React.ReactNode }) {
	return <div className={className ? `${CONTAINER} ${className}` : CONTAINER}>{children}</div>;
}
