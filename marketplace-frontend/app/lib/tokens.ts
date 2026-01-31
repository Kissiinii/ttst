export function getClientToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setClientToken(token: string) {
  localStorage.setItem("token", token);
}

export function clearClientToken() {
  localStorage.removeItem("token");
}

export function getProviderToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("provider_token");
}

export function setProviderToken(token: string) {
  localStorage.setItem("provider_token", token);
}

export function clearProviderToken() {
  localStorage.removeItem("provider_token");
}
