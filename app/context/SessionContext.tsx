"use client";
import { loginUser, logoutUser } from "@/app/actions/auth-actions";
import { Session } from "@/app/models/user";
import { serverFetchAPI } from "@/lib/server-fetch";
//import { clientFetchAPI } from "@/lib/cliente-fetch";
import { useRouter } from "next/navigation";
import { createContext, PropsWithChildren, useContext, useState } from "react";
import { toast } from "sonner";
import z from "zod";

const passwordSchema = z.string()
	.min(8, "La contraseña debe tener al menos 8 caracteres");

const userNameSchema = z.string()
	.min(3, "El nombre de usuario debe tener al menos 3 caracteres")
	.max(20, "El nombre de usuario debe tener menos de 20 caracteres")
	.regex(/^[a-zA-Z0-9_\s]+$/, "El nombre de usuario solo puede contener letras, números y guiones bajos")
	.refine((value) => !/^\d+$/.test(value), {
		message: "El nombre de usuario no puede contener solo números",
	});

export const formSignupSchema = z.object({
	userName: userNameSchema,
	email: z.email("El correo electrónico no es válido").trim().min(1, "El correo electrónico es obligatorio"),
	password: passwordSchema,
	passwordConfirmation: z.string().min(3, "La contraseña debe tener al menos 3 caracteres")
}).refine((data) => data.password === data.passwordConfirmation, {
	message: "Las contraseñas no coinciden",
	path: ["passwordConfirmation"],
});
export type FormSignupSchemaType = z.infer<typeof formSignupSchema>;
export type FormSignupWithoutConfirmationSchemaType = Omit<FormSignupSchemaType, "passwordConfirmation">;

export const formLoginSchema = z.object({
	email: z.email({ message: "Email no válido" }),
	password: z.string().min(3, "Debe tener al menos 3 caracteres")
});
export type FormLoginSchemaType = z.infer<typeof formLoginSchema>;

type SessionContextType = {
	handleLogin: (credentials: FormLoginSchemaType) => Promise<void>;
	handleRegisterUser: (credentials: FormSignupWithoutConfirmationSchemaType) => Promise<void>;
	handleLogout: () => Promise<void>;
	session: Session | undefined;
};

interface SessionContextProviderProps extends PropsWithChildren { }

const SessionContext = createContext({} as SessionContextType);

export function SessionContextProvider({ children }: SessionContextProviderProps) {
	//const [user, setUser] = useState<SessionUser | undefined>(undefined);
	const router = useRouter();
	const [session, setSession] = useState<Session | undefined>(undefined);

	async function handleLogin(credentials: FormLoginSchemaType) {
		// const { apiData, apiError } = await clientFetchAPI<Session>("POST", "/auth/login", credentials);
		// if (apiError || !apiData) {
		// 	toast.error("Error al intentar iniciar sesión", { position: "top-center" });
		// 	return;
		// }
		const newSession = await loginUser(credentials);
		if (!newSession) {
			toast.error("Error al intentar iniciar sesión", { position: "top-center" });
			return;
		}
		setSession(newSession);
		router.push("/dashboard");
	}

	async function handleRegisterUser(credentials: FormSignupWithoutConfirmationSchemaType) {
		const { apiData, apiError } = await serverFetchAPI<Session>("POST", "/auth/register", {
			userName: credentials.userName,
			email: credentials.email,
			password: credentials.password
		});
		if (apiError) {
			console.log("Error al registrar usuario", apiError);
			toast.error("Error al registrar usuario", { position: "top-center" });
			return;
		}
		toast.success("Usuario registrado con éxito", { position: "top-center" });
		router.push("/login");
	}

	async function handleLogout() {
		//const { apiData, apiError } = await serverFetchAPI<Session>("POST", "/auth/logout");
		await logoutUser();
		//removeActiveUserCookie();
		//setUser(undefined);
		router.push("/login");
	}

	return (
		<SessionContext.Provider value={{ handleLogin, handleRegisterUser, handleLogout, session }}>
			{children}
		</SessionContext.Provider>
	);
}

export function useSession() {
	return useContext(SessionContext);
}