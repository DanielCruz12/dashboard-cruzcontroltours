// Resuelve URLs de imágenes para mostrarlas vía CloudFront.
//
// El bucket S3 es privado (solo CloudFront con OAC puede leerlo), así que
// las URLs directas `https://<bucket>.s3.<region>.amazonaws.com/<key>`
// guardadas en la base de datos devuelven 403. Esta utilidad las convierte
// a `https://<cloudfront-domain>/<key>` sin necesidad de migrar registros.
//
// - Solo convierte URLs virtuales de S3 (`<bucket>.s3.<region>.amazonaws.com`).
// - Deja intactas las que ya usan CloudFront y cualquier otra URL externa,
//   relativa, blob: o inválida.
// - Sin dominio configurado, devuelve la URL original.

const S3_VIRTUAL_HOSTED_RE = /^[^.]+\.s3[.-][a-z0-9-]+\.amazonaws\.com$/i;

function normalizeCloudFrontDomain(domain: string): string {
  return domain
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

export function resolveImageUrl(
  rawUrl: string | null | undefined,
  cloudfrontDomain: string | null | undefined = process.env
    .NEXT_PUBLIC_CLOUDFRONT_DOMAIN,
): string {
  if (!rawUrl) return "";
  const domain = normalizeCloudFrontDomain(cloudfrontDomain ?? "");
  if (!domain) return rawUrl;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return rawUrl;
  }

  const host = parsed.hostname.toLowerCase();
  const cfHost = domain.toLowerCase();
  if (host === cfHost || host.endsWith(`.${cfHost}`)) return rawUrl;
  if (!S3_VIRTUAL_HOSTED_RE.test(host)) return rawUrl;

  return `https://${domain}${parsed.pathname}${parsed.search}${parsed.hash}`;
}
