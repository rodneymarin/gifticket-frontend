"use server";
import { APIResponseData } from "@/lib/utils";
import { cookies } from "next/headers";

export async function removeSessionCookies() {
	try {
		const cookieStore = await cookies();
		cookieStore.delete("accessToken");
		cookieStore.delete("refreshToken");
	} catch (err) {
		console.log(err);
	}
}

export async function serverFetchAPI<T>(method: string, endpoint: string, bodyParams?: any | undefined): Promise<{ apiData: T, apiError?: string; }> {
	const apiURL = process.env.NEXT_PUBLIC_API_URL || "";

	try {
		const cookieStore = await cookies();
		const accessToken = cookieStore.get("accessToken")?.value;
		console.log({ bodyParams });
		const fetchConfig: RequestInit = {
			method: method,
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${accessToken}`
			},
			body: JSON.stringify(bodyParams)
		};
		const apiResponse = await fetch(`${apiURL}${endpoint}`, fetchConfig);
		const resultData: APIResponseData = await apiResponse.json();
		if (!apiResponse.ok) {
			if (apiResponse.status === 401) {
				removeSessionCookies();
			}
			return { apiData: resultData.data, apiError: resultData.message };
		}
		return { apiData: resultData.data };
	} catch (err: any) {
		console.error(`fech api error endpoint: ${endpoint}`, err);
		return { apiData: {} as T, apiError: "Error al llamar Api" };
	}

}