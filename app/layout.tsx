import { GeistMono } from "geist/font/mono";
import type { Metadata } from "next";
import { DM_Sans, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
	subsets: ["latin"],
	variable: "--font-syne",
	weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
	subsets: ["latin"],
	variable: "--font-dm-sans",
});

export const metadata: Metadata = {
	title: "snip.dev — Code snippet manager",
	description:
		"Save, organise and share code snippets with syntax highlighting and full-text search.",
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en" className="dark">
			<body
				className={`${syne.variable} ${dmSans.variable} ${GeistMono.variable} font-mono antialiased bg-base text-tx-1`}
			>
				{children}
			</body>
		</html>
	);
}
