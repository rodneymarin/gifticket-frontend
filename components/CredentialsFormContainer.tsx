import { AppLogo } from "@/components/AppLogo";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { PropsWithChildren } from "react";

interface CardCredentialsProps extends PropsWithChildren {
	title: string;
}

export default function CardCredentials({ children, title }: CardCredentialsProps) {
	return (
		//<Card className="flex flex-col gap-4 items-center rounded-lg bg-white p-4 shadow-lg max-w-3xs w-full">
		<div className="flex flex-col items-center gap-5 px-4 md:px-0 w-full md:max-w-96">
			<AppLogo linkSrc="/home" />
			<Card className="w-full shadow-xl">
				<CardHeader className="mx-auto w-full">
					<CardTitle className="text-2xl">{title}</CardTitle>
				</CardHeader>
				{children}
			</Card>
		</div>

	);
}