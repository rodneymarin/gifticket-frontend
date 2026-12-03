export interface Ticket {
	buyerId: string;
	ticketNumber: number;
}

/** Muestra 00, 01…09 y deja intactos los números de tres cifras (100). */
export function formatTicketNumber(ticketNumber: number): string {
	return String(ticketNumber).padStart(2, "0");
}