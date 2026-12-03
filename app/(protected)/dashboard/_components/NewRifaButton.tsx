"use client";
import { createRifa } from "@/app/actions/rifas-actions";
import { Partial_Rifa } from "@/app/models/rifa";
import { StartNumberField } from "@/components/StartNumberField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const formNewRifaSchema = z.object({
	name: z.string().min(3, "Nombre de rifa debe tener al menos 3 carácteres").max(50, "Nombre de rifa debe tener máximo 50 carácteres"),
	maxNumber: z.number().min(10, "Rifa debe tener al menos 10 números").max(100, "Rifa debe tener máximo 100 números"),
	startNumber: z.union([z.literal(0), z.literal(1)]),
	title: z.string().min(3, "Título debe tener al menos 3 carácteres").max(150, "Título máximo 150 carácteres"),
	body: z.string(),
});

interface NewRifaButtonProps {

}

export function NewRifaButton({ }: NewRifaButtonProps) {
	const router = useRouter();
	const [isNewRifaOpen, setIsNewRifaOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const form = useForm<z.infer<typeof formNewRifaSchema>>({
		resolver: zodResolver(formNewRifaSchema),
		mode: "onSubmit",
	});

	function initForm() {
		if (isNewRifaOpen) {
			form.reset({
				name: "",
				maxNumber: 10,
				startNumber: 1,
				title: "",
				body: ""
			});
		}
		setIsLoading(false);
	}

	async function handleNewRifaCreation(data: z.infer<typeof formNewRifaSchema>) {
		setIsLoading(true);
		const rifaToUpdate: Partial_Rifa = {
			name: data.name,
			title: data.title,
			maxNumber: data.maxNumber,
			startNumber: data.startNumber,
		};
		if (data.body) rifaToUpdate.body = data.body;
		const isUpdated = await createRifa(rifaToUpdate);
		if (!isUpdated) {
			toast.error("Error actualizando rifa");
		} else {
			toast.success("Nueva rifa creada");
			setIsNewRifaOpen(false);
			router.refresh();
		}
	}

	useEffect(() => {
		initForm();
	}, [isNewRifaOpen]);

	return (
		<div className="flex w-full justify-center">
			<Button variant="secondary" className="md:w-fit md:px-6 items-center justify-center" onClick={() => setIsNewRifaOpen(true)}>
				<Plus size={16} />
				<span className="hidden md:inline">Crear nueva rifa</span>
				<span className="md:hidden">Nueva rifa</span>
			</Button>
			<Dialog open={isNewRifaOpen} onOpenChange={setIsNewRifaOpen}>
				<DialogContent aria-describedby={undefined}>
					<form onSubmit={form.handleSubmit(handleNewRifaCreation)} onError={(e) => console.log("Error en el formulario")} className="flex flex-col gap-4">
						<DialogHeader>
							<DialogTitle>Crear nueva rifa</DialogTitle>
						</DialogHeader>
						<FieldGroup>
							<Field>
								<FieldLabel>Nombre de la rifa</FieldLabel>
								<Input {...form.register("name")} />
								{form.formState.errors.name?.message && <FieldError>{form.formState.errors.name?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel>Título</FieldLabel>
								<Input {...form.register("title")} />
								{form.formState.errors.title?.message && <FieldError>{form.formState.errors.title?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel>Descripción</FieldLabel>
								<Textarea {...form.register("body")} />
								{form.formState.errors.body?.message && <FieldError>{form.formState.errors.body?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel>Cantidad de tickets</FieldLabel>
								<Input {...form.register("maxNumber", { valueAsNumber: true })} type="number" />
								{form.formState.errors.maxNumber?.message && <FieldError>{form.formState.errors.maxNumber?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel>Numeración inicial</FieldLabel>
								<StartNumberField
									value={form.watch("startNumber")}
									onChange={(value) => form.setValue("startNumber", value, { shouldValidate: true })}
									description="Elige si la rifa comienza en 00 o en 01."
								/>
								{form.formState.errors.startNumber?.message && <FieldError>{form.formState.errors.startNumber.message}</FieldError>}
							</Field>
						</FieldGroup>
						<DialogFooter>
							<Button variant="outline" type="button" onClick={() => setIsNewRifaOpen(false)}>Cancelar</Button>
							<Button type="submit" className="min-w-28">
								{isLoading && <LoaderCircle className="animate-spin shrink-0 text-primary-foreground" size={16} />}
								Guardar
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</div>
	);
}