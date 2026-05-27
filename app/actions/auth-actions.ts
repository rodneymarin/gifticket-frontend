"use server";
import { Session, UserInfo } from "@/app/models/user";
import { removeSessionCookies, serverFetchAPI } from "@/lib/server-fetch";
import { APIResponseData } from "@/lib/utils";
import { cookies } from "next/headers";

const isProduction = process.env.NODE_ENV === "production";

export async function loginUser(credentials: { email: string, password: string; }): Promise<Session | undefined> {
	const { apiData, apiError } = await serverFetchAPI<Session>("POST", "/auth/login", credentials);
	if (apiError || !apiData) {
		console.log(apiError);
		return undefined;
	}
	const cookieStore = await cookies();
	cookieStore.set("accessToken", apiData.session.accessToken, {
		httpOnly: true,
		secure: isProduction,
		sameSite: "lax",
		path: "/",
		maxAge: 3 * 24 * 60 * 60 //3 days
	});
	cookieStore.set("refreshToken", apiData.session.refreshToken, {
		httpOnly: true,
		secure: isProduction,
		sameSite: "lax",
		path: "/",
		maxAge: 7 * 24 * 60 * 60 //1 week
	});
	return apiData;
}

export async function logoutUser() {
	const { apiData, apiError } = await serverFetchAPI<Session>("POST", "/auth/logout");
	if (apiError) {
		console.log(apiError);
	}
	removeSessionCookies();
	return;
}

export async function validateAccessToken(): Promise<UserInfo | undefined> {
	//const apiURL = process.env.NEXT_PUBLIC_API_URL || "";
	//const cookieStore = await cookies();
	// if (!cookieStore.has("accessToken")) {
	// 	return undefined;
	// }
	// try {
	// 	const cookieString = cookieStore.toString();
	// 	console.log("cookies", cookieString);
	// 	const apiResponse = await fetch(`${apiURL}/auth/validate-token`, {
	// 		method: "POST",
	// 		credentials: "include",
	// 		headers: {
	// 			"Cookie": cookieString,
	// 		},
	// 	});
	// 	if (apiResponse.ok) {
	// 		const resultData: APIResponseData = await apiResponse.json();
	// 		return resultData.data;
	// 	}
	// } catch (err) {
	// 	console.log(err);
	// }
	//cookieStore.delete("userId");
	const { apiData, apiError } = await serverFetchAPI<UserInfo>("POST", "/auth/validate-token");
	if (apiError || !apiData) {
		return undefined;
	}
	return apiData;
}