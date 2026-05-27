import { validateAccessToken } from "@/app/actions/auth-actions";
import { redirect } from "next/navigation";

export default async function PublicLayout({ children, }: Readonly<{ children: React.ReactNode; }>) {

	const userInfo = await validateAccessToken();
	//const { session } = useSession();

	if (userInfo) {
		console.log("No autorizado - no hay sesión");
		redirect("/dashboard");
	}

	return (
		<div className="container px-4 flex flex-col gap-5 items-center mx-auto">
			{children}
		</div>
	);
}