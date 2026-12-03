"use client";

import type { Rifa } from "@/app/models/rifa";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { renderRifaImage } from "@/lib/rifa-export-image";

interface ExportRifaImageButtonProps {
	rifa: Rifa;
}

export function ExportRifaImageButton({ rifa }: ExportRifaImageButtonProps) {
	const [isExporting, setIsExporting] = useState(false);

	async function handleExport(format: "png" | "jpeg") {
		setIsExporting(true);
		try {
			const canvas = await renderRifaImage(rifa);
			const blob = await new Promise<Blob>((resolve, reject) => {
				canvas.toBlob((result) => {
					if (result) {
						resolve(result);
					} else {
						reject(new Error("No se pudo generar la imagen"));
					}
				}, `image/${format}`, 0.92);
			});

			const objectUrl = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = objectUrl;
			link.download = `rifa-${rifa.id}.${format === "jpeg" ? "jpg" : "png"}`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(objectUrl);

			toast.success("Imagen lista para compartir");
		} catch (error) {
			console.error(error);
			toast.error("No se pudo generar la imagen");
		} finally {
			setIsExporting(false);
		}
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline" disabled={isExporting}>
					{isExporting ? <LoaderCircle className="animate-spin" size={16} /> : <Download size={16} />}
					Exportar imagen
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuItem onClick={() => handleExport("png")}>Descargar PNG</DropdownMenuItem>
				<DropdownMenuItem onClick={() => handleExport("jpeg")}>Descargar JPG</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
