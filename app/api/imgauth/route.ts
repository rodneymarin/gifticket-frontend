import ImageKit from "@imagekit/nodejs";

const imageKit = new ImageKit({
	privateKey: process.env.IMAGEKIT_PRIVATE_KEY as string,

});

export async function GET() {
	const authParams = imageKit.helper.getAuthenticationParameters();
	return new Response(JSON.stringify(authParams));
}