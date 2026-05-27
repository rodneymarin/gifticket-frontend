import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	images: {
		remotePatterns: [
			new URL("https://ik.imagekit.io/rodneymarin/**"),
		],
		//domains: ["https://ik.imagekit.io"],
	},
	// async rewrites() {
	// 	return [
	// 		{
	// 			source: '/api-backend/:path*',
	// 			destination: 'https://gifticket-backend.rodneymarin.com/:path*',
	// 		},
	// 	];
	// },
};

export default nextConfig;
