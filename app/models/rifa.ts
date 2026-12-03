import { Ticket } from "@/app/models/ticket";

export interface RifaSummary {
	id: string;
	name: string;
	maxNumber: number;
	startNumber?: 0 | 1;
	disabled: boolean;
	title: string;
	body?: string;
	titleImage?: string;
	soldTickets: number;
}

export interface Rifa extends Omit<RifaSummary, "soldTickets"> {
	// id: string;
	// name: string;
	// userID: string;
	// maxNumber: number;
	// disabled: boolean;
	// title: string;
	// body?: string;
	// titleImage?: string;
	tickets?: Ticket[];
}

export type Partial_Rifa = Partial<Omit<Rifa, "id">>;

/** Las rifas antiguas sin el campo se comportan como numeración desde 01. */
export function getRifaStartNumber(rifa: Pick<RifaSummary, "startNumber">): 0 | 1 {
	return rifa.startNumber === 0 ? 0 : 1;
} 