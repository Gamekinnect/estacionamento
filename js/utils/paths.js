export function appUrl(path) {
  const cleanPath = String(path).replace(/^\/+/, '');
  const currentPath = window.location.pathname;
  let root = currentPath.replace(/\/[^/]*$/, '');

  if (currentPath.includes('/pages/')) root = currentPath.split('/pages/')[0];
  if (currentPath.includes('/cliente/')) root = currentPath.split('/cliente/')[0];

  return `${root}/${cleanPath}`.replace(/\/{2,}/g, '/');
}
