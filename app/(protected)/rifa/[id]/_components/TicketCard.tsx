"use client";
import { updateRifa } from "@/app/actions/rifas-actions";
import { type Partial_Rifa, Rifa } from "@/app/models/rifa";
import { formatTicketNumber } from "@/app/models/ticket";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface TicketCardProps {
	rifa: Rifa;
	ticketNumber: number;
	isSold: boolean;
}

export function TicketCard({ rifa, ticketNumber, isSold }: TicketCardProps) {
	const [isLoading, setIsLoading] = useState<boolean>(false);

	useEffect(() => {
		setIsLoading(false);
	}, [isSold]);

	async function handleUpdateRifa() {
		// if (!rifa.tickets) {
		// 	return;
		// }
		setIsLoading(true);
		const ticketExists = rifa.tickets?.some(ticket => ticket.ticketNumber === ticketNumber);
		if (ticketExists) {
			const newTickets = rifa.tickets?.filter(ticket => ticket.ticketNumber !== ticketNumber);
			const updatedRifa: Partial_Rifa = {
				tickets: newTickets
			};
			const isUpdated = await updateRifa(updatedRifa, rifa.id);
			if (!isUpdated) {
				toast.error("Error actualizando rifa");
			}
			//setIsLoading(false);
			return;
		} else {
			const newTickets = [...rifa.tickets || [], { ticketNumber, buyerId: "" }].sort((a, b) => a.ticketNumber - b.ticketNumber);
			const updatedRifa: Partial_Rifa = {
				tickets: newTickets
			};
			const isUpdated = await updateRifa(updatedRifa, rifa.id);
			if (!isUpdated) {
				toast.error("Error actualizando rifa");
			}
			//setIsLoading(false);
			return;
		}
		//setIsLoading(false);
	}

	return (
		<Dialog>
			<DialogTrigger asChild disabled={isLoading}>
				<div data-slot="ticket" key={ticketNumber} className={cn(
					"relative flex items-center justify-center p-4 w-full h-18 shrink-0 rounded-lg border transition-all",
					isSold && "border-primary/20 bg-primary/20",
					isLoading ? "pointer-events-none" : isSold ? "hover:bg-primary/50 cursor-pointer" : "cursor-pointer hover:border-primary hover:ring-1 hover:ring-primary/50 hover:bg-primary/10"
				)} >
					<p className={`text-lg font-semibold text-foreground`}>{formatTicketNumber(ticketNumber)}</p>
					{isSold && !isLoading && <Badge size="sm" variant="outline" className="absolute top-1 right-1 border-primary text-primary">Vendido</Badge>}
					{isLoading && <LoaderCircle className="absolute top-1 right-1 animate-spin shrink-0 text-primary" size={16} />}
				</div>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{`${isSold ? "Liberar ticket" : "Marcar como vendido"}`}</DialogTitle>
					<DialogDescription>
						{isSold ? "¿Estás seguro que deseas liberar este ticket?" : "¿Estás seguro que deseas marcar este ticket como vendido?"}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="outline">Cancelar</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button onClick={handleUpdateRifa}>Aceptar</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>

	);
}