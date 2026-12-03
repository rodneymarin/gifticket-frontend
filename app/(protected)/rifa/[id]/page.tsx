import { RifaTitleImage } from "@/app/(protected)/_components/RifaTitleImage";
import { ExportRifaImageButton } from "@/app/(protected)/rifa/[id]/_components/ExportRifaImageButton";
import { RichText } from "@/components/RichText";
import { RifaActionsMenu } from "@/app/(protected)/rifa/[id]/_components/RifaActionsMenu";
import { TicketList } from "@/app/(protected)/rifa/[id]/_components/TicketList";
import { Rifa } from "@/app/models/rifa";
import { serverFetchAPI } from "@/lib/server-fetch";
import { ChevronLeft } from "lucide-react";

export default async function RifaPage({ params }: Readonly<{ params: Promise<{ id: string; }>; }>) {
	const { id: rifaId } = await params;

	const { apiError, apiData: rifa } = await serverFetchAPI<Rifa>("GET", `/rifas/${rifaId}`);
	if (apiError) {
		return <p>Error cargando rifa</p>;
	}

	return (
		<div className="flex flex-col w-full gap-5">
			<div className="flex gap-4 grow items-center justify-between">
				<a href="/dashboard" className="flex gap-1 items-center text-primary underline cursor-pointer"><ChevronLeft size={16} /> Volver al dashboard</a>
				<div className="flex items-center gap-2">
					<ExportRifaImageButton rifa={rifa} />
					<RifaActionsMenu rifa={rifa} />
				</div>
			</div>
			<h1 className="text-2xl font-semibold truncate grow">{rifa.name}</h1>
			<div data-slot="rifa-header" className="flex gap-4 w-full p-4 rounded-xl border">
				<RifaTitleImage src={rifa.titleImage} variant="large" />
				<div className="flex flex-col gap-2 pt-2 grow">
					<h3 className="text-2xl leading-tight font-medium"><RichText text={rifa.title} /></h3>
					<p className="flex flex-col grow whitespace-pre-line break-words"><RichText text={rifa.body} /></p>
				</div>
			</div>
			<TicketList maxNumber={rifa.maxNumber} rifa={rifa} />
		</div>
	);
}