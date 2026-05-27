"use server";

import { Partial_Rifa, Rifa } from "@/app/models/rifa";
import { serverFetchAPI } from "@/lib/server-fetch";
import { revalidatePath } from "next/cache";

export async function updateRifa(rifaData: Partial_Rifa, rifaId: string): Promise<boolean> {
	const { apiError } = await serverFetchAPI("PATCH", `/rifas/update/${rifaId}`, rifaData);
	if (apiError) {
		return false;
	}
	revalidatePath("/rifa");
	return true;
}

export async function createRifa(rifaData: Partial_Rifa): Promise<boolean> {
	const { apiError } = await serverFetchAPI("POST", `/rifas/create/`, rifaData);
	if (apiError) {
		console.log("Error creando rifa");
		return false;
	}
	revalidatePath("/dashboard");
	return true;
}

export async function removeRifa(rifaId: string): Promise<boolean> {
	const { apiError } = await serverFetchAPI("DELETE", `/rifas/delete/${rifaId}`);
	if (apiError) {
		console.log("Error creando rifa");
		return false;
	}
	revalidatePath("/dashboard");
	return true;
}