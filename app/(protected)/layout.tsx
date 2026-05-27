
import SessionButton from "@/app/(protected)/_components/SessionButton";
import { validateAccessToken } from "@/app/actions/auth-actions";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({ children, }: Readonly<{ children: React.ReactNode; }>) {
	const userInfo = await validateAccessToken();

	if (!userInfo) {
		console.log("No autorizado - no hay sesión");
		redirect("/login");
	}

	return (
		<div className="flex flex-col w-full bg-white max-w-5xl mx-auto min-h-screen">
			<header className="flex w-full h-15 bg-primary/20 justify-between items-center px-4">
				<Link href="/">
					<div className="flex gap-1 items-center">
						<Image src="/rifa_logo.png" alt="Gifticket logo" width={28} height={28} />
						<h2 className="text-3xl text-primary font-semibold">Gifticket</h2>
					</div>
				</Link>
				<SessionButton >{userInfo.name || ""}</SessionButton>
			</header>
			<div className="p-4">
				{children}
			</div>
		</div>
	);
}