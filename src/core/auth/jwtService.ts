const TOKEN_KEY = 'jwtToken';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const destroyToken = (): void => localStorage.removeItem(TOKEN_KEY);
