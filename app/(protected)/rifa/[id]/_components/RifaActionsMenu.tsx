"use client";
import { removeRifa, updateRifa } from "@/app/actions/rifas-actions";
import { getRifaStartNumber, Partial_Rifa, Rifa } from "@/app/models/rifa";
import { StartNumberField } from "@/components/StartNumberField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ellipsis, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const formRifaTextSchema = z.object({
	name: z.string().min(3, "Nombre de rifa debe tener al menos 3 carácteres").max(50, "Nombre de rifa debe tener máximo 50 carácteres"),
	title: z.string().min(3, "El título debe tener al menos 3 carácteres").max(150, "El título debe tener máximo 150 carácteres"),
	body: z.string().optional(),
	startNumber: z.union([z.literal(0), z.literal(1)])
});

interface RifaActionMenuProps {
	rifa: Rifa;
}

export function RifaActionsMenu({ rifa }: RifaActionMenuProps) {
	const router = useRouter();
	const hasSoldTickets = (rifa.tickets?.length ?? 0) > 0;
	const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [isUploadingImage, setIsUploadingImage] = useState(false);
	const [isUpdateTextDialogOpen, setIsUpdateTextDialogOpen] = useState(false);
	const [isUpdatingText, setIsUpdatingText] = useState(false);
	const form = useForm<z.infer<typeof formRifaTextSchema>>({
		resolver: zodResolver(formRifaTextSchema),
		mode: "onSubmit"
	});

	function initTextForm() {
		if (isUpdateTextDialogOpen) {
			form.reset({
				name: rifa.name,
				title: rifa.title,
				body: rifa.body,
				startNumber: getRifaStartNumber(rifa)
			});
		}
		setIsUpdatingText(false);
	}

	function handleFileInputClick() {
		fileInputRef.current?.click();
	}

	async function handleFileChange() {
		const file = fileInputRef.current?.files?.[0];
		if (!file) {
			return;
		}

		setIsUploadingImage(true);
		try {
			const formData = new FormData();
			formData.append("file", file);

			const uploadResponse = await fetch("/api/upload", {
				method: "POST",
				body: formData,
			});
			if (!uploadResponse.ok) {
				throw new Error("Error al subir la imagen");
			}

			const { url } = await uploadResponse.json() as { url: string };
			const actionResponse = await updateRifa({ titleImage: url }, rifa.id);
			if (!actionResponse) {
				throw new Error("Error al actualizar la rifa");
			}
			toast.success("Imagen actualizada");
		} catch (e) {
			console.log(e);
			toast.error("Error al subir la imagen");
		} finally {
			if (fileInputRef.current) {
				fileInputRef.current.value = "";
			}
			setIsUploadingImage(false);
		}
	}

	async function handleDeleteRifa() {
		const isRemoved = await removeRifa(rifa.id);
		if (!isRemoved) {
			toast.error("Error actualizando rifa");
		} else {
			toast.success("Rifa eliminada");
			router.push("/dashboard");
		}
		setIsRemoveDialogOpen(false);
	}

	async function handleUpdateRifa(data: z.infer<typeof formRifaTextSchema>) {
		setIsUpdatingText(true);
		const rifaToUpdate: Partial_Rifa = {
			name: data.name,
			title: data.title,
			body: data.body,
			startNumber: data.startNumber
		};
		const isUpdated = await updateRifa(rifaToUpdate, rifa.id);
		if (!isUpdated) {
			toast.error("Error actualizando rifa");
		}
	}

	useEffect(() => {
		setIsUploadingImage(false);
		setIsUpdateTextDialogOpen(false);
	}, [rifa]);

	useEffect(() => {
		initTextForm();
	}, [isUpdateTextDialogOpen]);

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant="outline"><Ellipsis /></Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuGroup>
						<DropdownMenuItem onClick={handleFileInputClick}>Cambiar imagen</DropdownMenuItem>
						{/* <ImageMenuItem rifa={rifa} >Cambiar imagen</ImageMenuItem> */}
						<DropdownMenuItem onClick={() => setIsUpdateTextDialogOpen(true)}>Editar rifa</DropdownMenuItem>
					</DropdownMenuGroup>
					<DropdownMenuSeparator />
					<DropdownMenuGroup>
						<DropdownMenuItem onClick={() => setIsRemoveDialogOpen(true)}>Eliminar rifa</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>

			<Dialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Eliminar rifa</DialogTitle>
						<DialogDescription>
							¿Estas seguro de eliminar la rifa {rifa.name}?
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button onClick={handleDeleteRifa}>Eliminar</Button>
						<Button variant="outline" onClick={() => setIsRemoveDialogOpen(false)}>Cancelar</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<input type="file" className="hidden" accept="image/*" ref={fileInputRef} onChange={handleFileChange} />

			<Dialog open={isUploadingImage} >
				<DialogContent aria-describedby={undefined} onPointerDownOutside={(e) => e.preventDefault()} showCloseButton={false} >
					<DialogHeader>
						<DialogTitle className="text-center">Subiendo imagen</DialogTitle>
					</DialogHeader>
					<div className="flex flex-row items-center justify-center gap-2">
						<LoaderCircle className="animate-spin shrink-0 text-primary" size={16} />
						<p>Por favor espere...</p>
					</div>
				</DialogContent>
			</Dialog>

			<Dialog open={isUpdateTextDialogOpen} onOpenChange={setIsUpdateTextDialogOpen} >
				<DialogContent>
					<form onSubmit={form.handleSubmit(handleUpdateRifa)} onError={(e) => console.log("Error en el formulario")} className="flex flex-col gap-4">
						<DialogHeader>
							<DialogTitle>Editar rifa</DialogTitle>
						</DialogHeader>
						<DialogDescription>Editar los datos, el título y el contenido de la rifa</DialogDescription>
						<FieldGroup>
							<Field>
								<FieldLabel>Nombre de la rifa</FieldLabel>
								<Input {...form.register("name")} />
								{form.formState.errors.name?.message && <FieldError>{form.formState.errors.name?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel htmlFor="title">Título</FieldLabel>
								<Input id="title" type="text" {...form.register("title")} />
								{form.formState.errors.title?.message && <FieldError>{form.formState.errors.title?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel htmlFor="body">Contenido</FieldLabel>
								<Textarea id="body" {...form.register("body")} />
								{form.formState.errors.body?.message && <FieldError>{form.formState.errors.body?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel>Numeración inicial</FieldLabel>
								<StartNumberField
									value={form.watch("startNumber")}
									onChange={(value) => form.setValue("startNumber", value, { shouldValidate: true })}
									disabled={hasSoldTickets}
									description={hasSoldTickets
										? "No se puede cambiar porque la rifa ya tiene tickets vendidos."
										: "Puedes cambiarla mientras no haya tickets vendidos."}
								/>
								{form.formState.errors.startNumber?.message && <FieldError>{form.formState.errors.startNumber.message}</FieldError>}
							</Field>
						</FieldGroup>
						<DialogFooter>
							<Button variant="outline" type="button" onClick={() => setIsUpdateTextDialogOpen(false)}>Cancelar</Button>
							<Button type="submit" className="min-w-28">
								{isUpdatingText && <LoaderCircle className="animate-spin shrink-0 text-primary-foreground" size={16} />}
								Guardar
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog >
		</>
	);
}