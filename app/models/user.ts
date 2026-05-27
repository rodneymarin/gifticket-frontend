export interface UserInfo {
	id: string,
	name: string,
	email: string;
}

export interface Session {
	user: UserInfo;
	session: {
		accessToken: string;
		refreshToken: string;
	};
}