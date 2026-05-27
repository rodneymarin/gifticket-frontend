import { validateAccessToken } from "@/app/actions/auth-actions";
import { NextRequest, NextResponse } from "next/server";
import { pathToRegexp } from "path-to-regexp";

export async function proxy(request: NextRequest) {
	const pathName = request.nextUrl.pathname;
	const publicPaths = ["/login", "/signup", "/forgot-password"];
	const protectedPaths = ["/dashboard", "/rifa/:id"];
	const isProtectedPath = protectedPaths.some((path) => {
		const regexPath = pathToRegexp(path);
		return regexPath.test(pathName);
	});
	const isPublicPath = publicPaths.some((path) => {
		const regexPath = pathToRegexp(path);
		return regexPath.test(pathName);
	});
	const hasAccessToken = request.cookies.has("accessToken");
	const hasRefreshToken = request.cookies.has("refreshToken");
	const isActiveSession = hasAccessToken || hasRefreshToken;
	//const isActiveSession = request.cookies.get("userId"); //localStorage.getItem("userId");
	const redirectLogin = NextResponse.redirect(new URL("/login", request.url));
	const redirectHome = NextResponse.redirect(new URL("/home", request.url));

	if (!isProtectedPath && !isPublicPath) {
		return redirectHome;
	}

	if (isProtectedPath) {
		// if (!isActiveSession) {
		// 	console.log("no hay active session");
		// 	return redirectLogin;
		// }
		//const validToken = await validateAccessToken();
		// if (!validToken) {
		// 	console.log("token invalido");
		// 	return redirectLogin;
		// }
		//return NextResponse.next();
	}
	// if (isPublicPath && isActiveSession) {
	// 	return NextResponse.redirect(new URL("/dashboard", request.url));
	// }
	return NextResponse.next();
}

export const config = {
	matcher: [
		"/dashboard",
		"/rifa",
		"/rifa/:id",
		"/login",
		"/signup",
		"/forgot-password",
		"/"
	]
};