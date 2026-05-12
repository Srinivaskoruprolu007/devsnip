import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./lib/jwt";

const PROTECTED_ROUTES = ["/dashboard", "/profile", "/settings", "/admin"];
const AUTH_ROUTES = ["/login", "/register"];
const ADMIN_ROUTES = ["/admin"];

function isMatch(url: string, routes: string[]) {
	return routes.some((route) => url.startsWith(route));
}

function addSecurityHeaders(res: NextResponse) {
	res.headers.set("X-Frame-Options", "DENY");
	res.headers.set("X-Content-Type-Options", "nosniff");
	res.headers.set("X-XSS-Protection", "1; mode=block");
	res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	return res;
}

export async function proxy(req: NextRequest) {
	const { pathname } = req.nextUrl;
	const token = req.cookies.get("auth_token")?.value;
	const payload = token ? await verifyToken(token) : null;

	if (isMatch(pathname, PROTECTED_ROUTES) && !payload) {
		return NextResponse.redirect(new URL("/login", req.url));
	}

	if (isMatch(pathname, AUTH_ROUTES) && payload) {
		return NextResponse.redirect(new URL("/dashboard", req.url));
	} else if (isMatch(pathname, ADMIN_ROUTES) && payload?.role !== "admin") {
		return NextResponse.redirect(new URL("/dashboard", req.url));
	}

	return addSecurityHeaders(NextResponse.next());
}

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
