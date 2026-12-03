import { get } from "@vercel/blob";

/**
 * Sirve la imagen de la rifa desde el mismo origen. El store es privado, así que
 * las URLs de Blob requieren el token: el navegador nunca lo ve. También admite
 * URLs públicas de Blob.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ encodedUrl: string; }>; }) {
	const { encodedUrl } = await params;

	let imageUrl: URL;
	try {
		imageUrl = new URL(decodeURIComponent(encodedUrl));
	} catch {
		return new Response("URL inválida", { status: 400 });
	}

	const isPrivateBlob = imageUrl.hostname.endsWith(".private.blob.vercel-storage.com");
	const isPublicBlob = imageUrl.hostname.endsWith(".public.blob.vercel-storage.com");
	if (imageUrl.protocol !== "https:" || (!isPrivateBlob && !isPublicBlob)) {
		return new Response("URL de imagen no permitida", { status: 400 });
	}

	try {
		if (isPrivateBlob) {
			const result = await get(imageUrl.toString(), { access: "private" });
			if (!result || result.statusCode !== 200 || !result.stream) {
				return new Response("No se pudo obtener la imagen", { status: 404 });
			}
			return new Response(result.stream, {
				headers: {
					"Content-Type": result.blob.contentType || "image/png",
					"Cache-Control": "private, max-age=3600",
				},
			});
		}

		const response = await fetch(imageUrl, { cache: "force-cache" });
		const contentType = response.headers.get("content-type") || "";
		if (!response.ok || !contentType.startsWith("image/")) {
			return new Response("No se pudo obtener la imagen", { status: 404 });
		}
		return new Response(response.body, {
			headers: {
				"Content-Type": contentType,
				"Cache-Control": "public, max-age=31536000, immutable",
			},
		});
	} catch (error) {
		console.error("Error obteniendo imagen de Vercel Blob:", error);
		return new Response("No se pudo obtener la imagen", { status: 502 });
	}
}
