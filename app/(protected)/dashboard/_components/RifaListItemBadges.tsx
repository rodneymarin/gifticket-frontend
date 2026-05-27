import { Rifa, RifaSummary } from "@/app/models/rifa";
import { Badge } from "@/components/ui/badge";

export function RifaListItemBadges({ rifa }: { rifa: RifaSummary; compact?: boolean; }) {
	return (
		<>
			<Badge variant="secondary">{`${rifa.maxNumber} total`}</Badge>
			<Badge variant="light-primary">
				{
					rifa.soldTickets > 0 ? `${rifa.soldTickets} vendidos` : "No hay vendidos"
				}
			</Badge>
		</>
	);
}