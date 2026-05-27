import { NewRifaButton } from "@/app/(protected)/dashboard/_components/NewRifaButton";
import RifaList from "@/app/(protected)/dashboard/_components/RifaList";

export default function DashboardPage() {
	//const { user, logOutUser } = useSession();

	return (
		<div className="flex flex-col gap-5">
			<RifaList />
			<NewRifaButton />
		</div>
	);
}