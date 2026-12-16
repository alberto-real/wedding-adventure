export function getBackendUrl(
  location: Pick<Location, 'hostname' | 'protocol' | 'origin'> = window.location,
): string {
  const { hostname, protocol, origin } = location;
  if (hostname === 'localhost' || /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
    return `${protocol}//${hostname}:3000`;
  }
  return origin;
}
