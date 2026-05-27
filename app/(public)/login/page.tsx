"use client";

import { FormLogin } from "@/app/(public)/login/_components/FormLogin";
import React from "react";

function LoginPage() {

	function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		// TODO: Implement login logic
	}

	return (
		<div className="min-h-screen flex items-center justify-center w-full">
			<FormLogin />
		</div>
	);
}

export default LoginPage;
