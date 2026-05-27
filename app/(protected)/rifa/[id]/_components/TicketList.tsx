import { TicketCard } from "@/app/(protected)/rifa/[id]/_components/TicketCard";
import { Rifa } from "@/app/models/rifa";
import { Ticket } from "@/app/models/ticket";

interface TicketListProps {
	maxNumber: number;
	//tickets: Ticket[];
	rifa: Rifa;
}

export function TicketList({ rifa, maxNumber }: TicketListProps) {

	return (
		// <div data-slot="ticket-list" className="flex flex-wrap gap-2">
		<div data-slot="ticket-list" className="grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(100px, 1fr))` }}>
			{
				Array.from({ length: maxNumber }).map((_, ticketNumber) => {
					const actualNumber = ticketNumber + 1;
					const isSold = rifa.tickets ? rifa.tickets.some(ticket => ticket.ticketNumber === actualNumber) : false;
					return (
						<TicketCard key={actualNumber} rifa={rifa} ticketNumber={actualNumber} isSold={isSold} />
					);
				})
			}
		</div>
	);
}