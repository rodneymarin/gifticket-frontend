import { RifaListItemBadges } from "@/app/(protected)/dashboard/_components/RifaListItemBadges";
import { RifaTitleImage } from "@/app/(protected)/_components/RifaTitleImage";
import { Rifa, RifaSummary } from "@/app/models/rifa";
import { RichText } from "@/components/RichText";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface RifaListItemProps {
	rifa: RifaSummary;
}

export async function RifaListItem({ rifa }: RifaListItemProps) {
	return (
		<Link href={`/rifa/${rifa.id}`} className="w-full">
			<div className="flex gap-4 p-2 rounded-2xl border hover:bg-primary/5 cursor-pointer transition-all">
				<RifaTitleImage src={rifa.titleImage} />
				<div className="flex flex-col justify-center grow min-w-0 gap-4">
					<h3 className="text-2xl font-medium truncate">{rifa.name}</h3>
					<div className="flex flex-col gap-2">
						<h4 className="font-medium leading-0"><RichText text={rifa.title} /></h4>
						<p className="text-neutral-500 truncate"><RichText text={rifa.body} /></p>
					</div>
					<div className="flex md:hidden gap-2 flex-wrap">
						<RifaListItemBadges rifa={rifa} compact />
					</div>
				</div>
				{/* <div className="flex flex-col gap-2 items-end justify-center">
				<Badge variant="secondary-outline">{rifa.maxNumber} tickets total</Badge>
				<Badge variant="success">
					{
						rifa.getSoldTickets() ? `${rifa.getSoldTickets()} tickets vendidos` : "No hay tickets vendidos"
					}
				</Badge>
			</div> */}
				<div className="hidden md:flex flex-col gap-2 items-end justify-center">
					<RifaListItemBadges rifa={rifa} />
				</div>
				<div className="flex items-center">
					<ChevronRight size={24} />
				</div>
			</div>
		</Link>
	);
}