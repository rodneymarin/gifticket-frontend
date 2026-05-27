import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { SessionContextProvider } from "@/app/context/SessionContext";

const fontOutfit = Outfit({
	variable: "--font-outfit",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Gifticket",
	description: "Administración de rifas",
};

export default function RootLayout({ children, }: Readonly<{ children: React.ReactNode; }>) {
	return (
		<html lang="en" className={`${fontOutfit.variable}`} >
			<body className="min-h-full flex flex-col bg-gray-100 h-full antialiased max-w-screen overflow-x-hidden">
				<SessionContextProvider>
					{children}
				</SessionContextProvider>
				<Toaster />
			</body>
		</html>
	);
}
