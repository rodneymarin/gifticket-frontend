import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	images: {
		remotePatterns: [
			{ protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
		],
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
