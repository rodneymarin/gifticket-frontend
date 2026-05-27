"use client";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { CircleUserRound } from "lucide-react";
import { useSession } from "@/app/context/SessionContext";
import { PropsWithChildren } from "react";


export default function SessionButton({ children }: PropsWithChildren) {
	const { handleLogout } = useSession();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline"><CircleUserRound />{children}</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-40" align="start">
				<DropdownMenuGroup>
					<DropdownMenuItem onClick={() => handleLogout()}>Cerrar sesión</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}