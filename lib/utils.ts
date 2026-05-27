import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export interface APIResponseData {
	status: number,
	message?: string,
	data: any;
}

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}


