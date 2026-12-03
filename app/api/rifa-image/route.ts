/**
 * Sirve la imagen de la rifa desde el mismo origen para poder dibujarla en un canvas
 * sin exponer el token ni contaminar el canvas por CORS. Solo acepta URLs públicas
 * de Vercel Blob.
 */
export async function GET(request: Request) {
	const requestedUrl = new URL(request.url).searchParams.get("url");
	if (!requestedUrl) {
		return new Response("Falta la URL de la imagen", { status: 400 });
	}

	let imageUrl: URL;
	try {
		imageUrl = new URL(requestedUrl);
	} catch {
		return new Response("URL inválida", { status: 400 });
	}

	if (imageUrl.protocol !== "https:" || !imageUrl.hostname.endsWith(".public.blob.vercel-storage.com")) {
		return new Response("URL de imagen no permitida", { status: 400 });
	}

	try {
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
