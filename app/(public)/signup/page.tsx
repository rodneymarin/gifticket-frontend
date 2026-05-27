"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import CardCredentials from "@/components/CredentialsFormContainer";
import { CardContent } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoaderCircle } from "lucide-react";
import { formSignupSchema, FormSignupSchemaType, useSession } from "@/app/context/SessionContext";

// export const formSignupSchema = z.object({
// 	name: z.string().min(3, "Debe tener al menos 3 caracteres"),
// 	email: z.string().email({ message: "Email no válido" }),
// 	password: z.string().min(3, "Debe tener al menos 3 caracteres"),
// 	repeatPassword: z.string().min(3, "Debe tener al menos 3 caracteres")
// }).refine((data) => data.password === data.repeatPassword, {
// 	message: "Las contraseñas no coinciden",
// 	path: ["repeatPassword"]
// });

function SignupPage() {
	const { handleRegisterUser } = useSession();
	const [isLoading, setIsLoading] = useState(false);
	const form = useForm<FormSignupSchemaType>({
		resolver: zodResolver(formSignupSchema),
		mode: "onSubmit"
	});

	async function onSubmit(data: FormSignupSchemaType) {
		setIsLoading(true);
		await handleRegisterUser({
			userName: data.userName,
			email: data.email,
			password: data.password
		});
		setIsLoading(false);
	}

	return (
		<div className="min-h-screen flex items-center justify-center w-full">
			<CardCredentials title="Crear cuenta">
				<CardContent>
					<form id="form-signup" onSubmit={form.handleSubmit(onSubmit)}>
						<FieldGroup>
							<Field>
								<FieldLabel htmlFor="userName">Nombre</FieldLabel>
								<Input {...form.register("userName")} id="userName" type="text" placeholder="Nombre completo" />
								{form.formState.errors.userName?.message && <FieldError>{form.formState.errors.userName?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
								<Input {...form.register("email")} id="email" type="email" placeholder="Correo electrónico" />
								{form.formState.errors.email?.message && <FieldError>{form.formState.errors.email?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel htmlFor="password">Contraseña</FieldLabel>
								<Input {...form.register("password")} id="password" type="password" />
								{form.formState.errors.password?.message && <FieldError>{form.formState.errors.password?.message}</FieldError>}
							</Field>
							<Field>
								<FieldLabel htmlFor="passwordConfirmation">Repetir contraseña</FieldLabel>
								<Input {...form.register("passwordConfirmation")} id="passwordConfirmation" type="password" />
								{form.formState.errors.passwordConfirmation?.message && <FieldError>{form.formState.errors.passwordConfirmation?.message}</FieldError>}
							</Field>
							<Field>
								<Button type="submit" disabled={isLoading}>
									{isLoading && <LoaderCircle className="animate-spin" />} Crear cuenta
								</Button>
							</Field>
						</FieldGroup>
					</form>
					<div className="mt-4 text-sm text-muted-foreground">
						¿Ya tienes cuenta? <Link href="/login" className="underline">Inicia sesión</Link>
					</div>
				</CardContent>
			</CardCredentials>
		</div>
	);
}

export default SignupPage;
