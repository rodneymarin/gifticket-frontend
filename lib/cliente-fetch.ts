import { APIResponseData } from "@/lib/utils";

export async function clientFetchAPI<T>(method: string, endpoint: string, bodyParams?: any | undefined): Promise<{ apiData: T, apiError?: string; }> {
	const apiURL = process.env.NEXT_PUBLIC_API_URL || "";
	try {
		const fetchConfig: RequestInit = {
			method: method,
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(bodyParams)
		};
		const apiResponse = await fetch(`${apiURL}${endpoint}`, fetchConfig);
		const resultData: APIResponseData = await apiResponse.json();
		if (!apiResponse.ok) {
			return { apiData: resultData.data, apiError: resultData.message };
		}
		return { apiData: resultData.data };
	} catch (err) {
		console.error("fech api error", err);
		return { apiData: {} as T, apiError: "Error al llamar Api" };
	}

}