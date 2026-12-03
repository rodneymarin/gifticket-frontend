import { TicketCard } from "@/app/(protected)/rifa/[id]/_components/TicketCard";
import { getRifaStartNumber, Rifa } from "@/app/models/rifa";

interface TicketListProps {
	maxNumber: number;
	//tickets: Ticket[];
	rifa: Rifa;
}

export function TicketList({ rifa, maxNumber }: TicketListProps) {
	const startNumber = getRifaStartNumber(rifa);

	return (
		// <div data-slot="ticket-list" className="flex flex-wrap gap-2">
		<div data-slot="ticket-list" className="grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(100px, 1fr))` }}>
			{
				Array.from({ length: maxNumber }).map((_, index) => {
					const actualNumber = startNumber + index;
					const isSold = rifa.tickets ? rifa.tickets.some(ticket => ticket.ticketNumber === actualNumber) : false;
					return (
						<TicketCard key={actualNumber} rifa={rifa} ticketNumber={actualNumber} isSold={isSold} />
					);
				})
			}
		</div>
	);
}