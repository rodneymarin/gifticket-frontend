import Image from "next/image";
import Link from "next/link";

export interface AppLogoProps {
	linkSrc?: string;
}

export function AppLogo({ linkSrc }: AppLogoProps) {
	return (
		<div>
			<Link className="flex gap-1 items-center" href={linkSrc || "/"}>
				<Image src="/rifa_logo.png" alt="Gifticket logo" width={32} height={32} unoptimized={true} />
				<h2 className="text-4xl text-primary font-semibold">Gifticket</h2>
			</Link>
		</div>
	);
}