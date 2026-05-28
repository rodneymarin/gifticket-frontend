import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import SectionReveal from "@/components/SectionReveal";
import { AppLogo } from "@/components/AppLogo";

const features = [
	{
		title: "Dashboard claro",
		description: "Visualiza todas tus rifas con resúmenes de tickets vendidos y disponibles.",
		highlight: "Monitoriza tu flujo en segundos",
	},
	{
		title: "Control total de tickets",
		description: "Marca tickets vendidos o libres con un solo clic y mantén todo actualizado.",
		highlight: "Todo en un mismo lugar",
	},
	{
		title: "Rifas personalizadas",
		description: "Agrega títulos e imágenes para cada rifa y gestiona los detalles de forma ágil.",
		highlight: "Más profesional y visual",
	},
	{
		title: "Mobile friendly",
		description: "Funciona bien en pantallas pequeñas y desktop con un diseño limpio y adaptado.",
		highlight: "Listo para tu portafolio",
	},
];

const steps = [
	{
		label: "1",
		title: "Crea tu cuenta",
		description: "Regístrate y accede a tu panel privado.",
	},
	{
		label: "2",
		title: "Agrega rifas",
		description: "Define el nombre, la imagen y la cantidad de tickets de cada rifa.",
	},
	{
		label: "3",
		title: "Administra tickets",
		description: "Marca vendidos, revisa disponibilidad y mantén tu rifa actualizada.",
	},
	{
		label: "4",
		title: "Elimina o actualiza",
		description: "Edita títulos, cambia imágenes o elimina rifas cuando lo necesites.",
	},
];

export default function HomePage() {
	return (
		<main className="min-h-screen bg-background max-w-7xl px-6 py-8 md:px-10 text-foreground flex flex-col gap-16 items-center">
			<header className="flex gap-4 justify-between w-full">
				<AppLogo />
				<div className="hidden md:flex items-center gap-3">
					<Button asChild variant="outline">
						<Link href="/login">Iniciar sesión</Link>
					</Button>
					<Button asChild>
						<Link href="/signup">Crear cuenta</Link>
					</Button>
				</div>
			</header>

			<SectionReveal className="flex flex-col w-full md:flex-row gap-12 items-center">
				<div className="max-w-md">
					<h1 className="font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
						Administra tus rifas desde un solo lugar.
					</h1>
					<p className="mt-6 text-lg leading-8 text-muted-foreground">
						Un panel pensado para crear, editar y seguir el estado de tus rifas sin complicaciones.
					</p>
					<div className="mt-10 flex flex-col gap-3 sm:flex-row">
						<Button asChild className="min-w-44">
							<Link href="/signup">Crear cuenta</Link>
						</Button>
						<Button asChild variant="outline" className="min-w-44">
							<Link href="/login">Iniciar sesión</Link>
						</Button>
					</div>
				</div>
				<div className="grow">
					<Image src="/home_picture.webp" width={500} height={500} alt="Rifa image" className="w-full" />
				</div>
			</SectionReveal>

			<SectionReveal className="flex flex-col gap-12">
				<div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
					<div>
						<p className="uppercase text-muted-foreground">
							Funcionalidades
						</p>
						<h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
							Todo lo que necesitas para gestionar las rifas.
						</h2>
					</div>
					<p className="text-base leading-7 text-muted-foreground">
						Un diseño pensado para que cada acción sea clara, rápida y accesible desde cualquier pantalla.
					</p>
				</div>
				<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
					{features.map((feature) => (
						<Card key={feature.title}>
							<CardHeader>
								<CardTitle>{feature.title}</CardTitle>
								<CardDescription>{feature.highlight}</CardDescription>
							</CardHeader>
							<CardContent>
								<p className="text-sm leading-6 text-muted-foreground">{feature.description}</p>
							</CardContent>
						</Card>
					))}
				</div>
			</SectionReveal>

			<SectionReveal className="rounded-4xl bg-primary/5 p-8">
				<div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
					<div className="flex flex-col max-w-xl gap-4">
						<p className="uppercase text-muted-foreground">
							Cómo funciona
						</p>
						<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
							Lleva tu primera rifa en cuatro pasos.
						</h2>
						<p className="text-base leading-7 text-muted-foreground">
							Un flujo simple para empezar, administrar y cerrar rifas sin perder tiempo.
						</p>
					</div>
					<div className="grid gap-4 sm:grid-cols-2">
						{steps.map((step) => (
							<div key={step.title} className="flex flex-col gap-2 rounded-2xl bg-card p-5 shadow-xl shadow-primary/5">
								<div className="flex items-center justify-between gap-4">
									<div>
										<p className="text-sm font-semibold text-primary">Paso {step.label}</p>
										<h3 className="mt-2 text-lg font-semibold text-foreground">{step.title}</h3>
									</div>
									<CheckCircle2 className="h-7 w-7 text-primary" strokeWidth={1} />
								</div>
								<p className="text-sm leading-6 text-muted-foreground">{step.description}</p>
							</div>
						))}
					</div>
				</div>
			</SectionReveal>

			<SectionReveal className="flex gap-4 flex-col max-w-2xl items-center rounded-4xl border border-border bg-card p-8 text-center">
				<p className="uppercase text-muted-foreground">
					Listo para comenzar
				</p>
				<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
					Tu próxima rifa empieza hoy.
				</h2>
				<p className="text-base leading-7 text-muted-foreground">
					Regístrate y prueba el flujo de rifas en una experiencia moderna, sencilla y profesional.
				</p>
				<Button asChild className="mt-4 min-w-52">
					<Link href="/signup">Crear cuenta</Link>
				</Button>
			</SectionReveal>

			<SectionReveal className="mt-8 w-full">
				<footer className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-t border-border pt-4 text-sm text-muted-foreground">
					<div className="flex gap-2">
						<p>Gifticket - Administrador de rifas | by</p>
						<Link href="https://www.rodneymarin.com" target="_blank" className="underline underline-offset-4">Rodney Marin</Link>
					</div>
					<div className="flex flex-wrap items-center gap-3">
						<Link href="/login" className="underline underline-offset-4">Login</Link>
						<Link href="/signup" className="underline underline-offset-4">Crear cuenta</Link>
					</div>
				</footer>
			</SectionReveal>
		</main>
	);
}

