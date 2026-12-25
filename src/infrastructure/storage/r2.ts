import { AwsClient } from "aws4fetch";

/**
 * Cloudflare R2 (S3-compatible) — HANYA server. Secret tidak pernah
 * dikirim ke browser; browser upload lewat presigned URL berumur pendek.
 * Env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
 * R2_BUCKET, R2_PUBLIC_BASE_URL (mis. https://media.invitnesia.com).
 * Tanpa env lengkap, isR2Configured=false dan app fallback ke
 * Supabase Storage.
 */
const accountId = process.env.R2_ACCOUNT_ID ?? "";
const accessKeyId = process.env.R2_ACCESS_KEY_ID ?? "";
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY ?? "";
const bucket = process.env.R2_BUCKET ?? "";
export const r2PublicBaseUrl = (process.env.R2_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");

export const isR2Configured = Boolean(
  accountId && accessKeyId && secretAccessKey && bucket && r2PublicBaseUrl,
);

function client() {
  return new AwsClient({
    accessKeyId,
    secretAccessKey,
    service: "s3",
    region: "auto",
  });
}

function objectUrl(key: string) {
  return `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${key
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

/** Presigned PUT URL (15 menit) + URL publik hasil upload. */
export async function presignR2Put(key: string, contentType: string) {
  const url = new URL(objectUrl(key));
  url.searchParams.set("X-Amz-Expires", "900");
  const signed = await client().sign(
    new Request(url, { method: "PUT", headers: { "content-type": contentType } }),
    { aws: { signQuery: true } },
  );
  return { uploadUrl: signed.url, publicUrl: `${r2PublicBaseUrl}/${key}`, key };
}

/** Hapus objek R2 (server-side, setelah kepemilikan diverifikasi pemanggil). */
export async function deleteR2Object(key: string) {
  const res = await client().fetch(objectUrl(key), { method: "DELETE" });
  return res.ok || res.status === 404;
}
