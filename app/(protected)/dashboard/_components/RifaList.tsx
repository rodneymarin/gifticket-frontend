import { RifaListItem } from "@/app/(protected)/dashboard/_components/RifaListItem";
import { RifaSummary } from "@/app/models/rifa";
import { serverFetchAPI } from "@/lib/server-fetch";

export default async function RifaList() {
	const { apiError, apiData: rifasList } = await serverFetchAPI<RifaSummary[]>("GET", "/rifas");
	if (apiError) {
		return <p>Error cargando rifas</p>;
	}

	if (rifasList.length === 0) {
		return <p className="w-full text-center pt-4 text-neutral-400">No hay rifas</p>;
	}

	return (
		<div className="flex flex-col gap-5 grow">
			{
				rifasList.map(item => <RifaListItem key={item.id} rifa={item} />)
			}
		</div>
	);
}