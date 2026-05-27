//import { formLoginSchema, FormLoginSchemaType, loginUserAction } from "@/app/(public)/login/actions";
import Link from "next/link";
import { formLoginSchema, FormLoginSchemaType, useSession } from "@/app/context/SessionContext";
import CardCredentials from "@/components/CredentialsFormContainer";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

export function FormLogin() {
	const { handleLogin } = useSession();
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const form = useForm<FormLoginSchemaType>({
		resolver: zodResolver(formLoginSchema),
		mode: "onSubmit"
	});

	async function onSubmit(data: FormLoginSchemaType) {
		setIsLoading(true);
		await handleLogin(data);
		setIsLoading(false);
	}

	return (
		<CardCredentials title="Iniciar sesión">
			<CardContent>
				<form id="form-login" onSubmit={form.handleSubmit(onSubmit)}>
					<FieldGroup>
						<Field>
							<FieldLabel htmlFor="email">Usuario</FieldLabel>
							<Input {...form.register("email")} type="email" placeholder="Correo electrónico" />
							{form.formState.errors.email?.message && <FieldError>{form.formState.errors.email?.message}</FieldError>}
						</Field>
						<Field>
							<FieldLabel htmlFor="password">Contraseña</FieldLabel>
							<Input {...form.register("password")} type="password" />
							{form.formState.errors.password?.message && <FieldError>{form.formState.errors.password?.message}</FieldError>}
						</Field>
						<Field >
							<Button type="submit" disabled={isLoading} >
								{isLoading && <LoaderCircle className="animate-spin" />} Iniciar sesión
							</Button>
						</Field>
					</FieldGroup>
				</form>
				<div className="mt-4 text-sm text-muted-foreground">
					¿No tienes cuenta? <Link href="/signup" className="underline">Crea una cuenta</Link>
				</div>
			</CardContent>
		</CardCredentials>
	);
}
