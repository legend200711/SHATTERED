// Copies one station episode from Cloudflare R2 into the public `programs` bucket.
// Body: {"name":"road-to-new-york"}. The source is fixed and nothing is ever overwritten.
import { createClient } from "npm:@supabase/supabase-js@2";

const SOURCE = "https://shattered-pwa.nthntjrn.workers.dev/api/media/";
const MAX = 50 * 1024 * 1024;
const say = (data: unknown, status = 200) => Response.json(data, { status });
const sha = async (b: ArrayBuffer) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req) => {
  const { name } = await req.json().catch(() => ({}));
  if (typeof name !== "string" || !/^[a-z0-9-]{1,80}$/.test(name)) return say({ error: "Bad episode name." }, 400);
  const file = `${name}.mp4`;
  const bucket = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!).storage.from("programs");
  const { data: there, error: listError } = await bucket.list("", { search: file });
  if (listError) return say({ error: listError.message }, 502);
  if (there.some((f) => f.name === file)) return say({ error: "Already backed up." }, 409);

  const from = await fetch(SOURCE + encodeURIComponent(`video/programs/${file}`));
  if (!from.ok) return say({ error: `Cloudflare answered ${from.status}.` }, 502);
  if (Number(from.headers.get("content-length")) > MAX) return say({ error: "Over the 50 MB limit." }, 413);
  const bytes = await from.arrayBuffer();
  const { error } = await bucket.upload(file, bytes, { contentType: "video/mp4", cacheControl: "31536000", upsert: false });
  if (error) return say({ error: error.message }, 502);
  return say({ stored: file, size: bytes.byteLength, sha256: await sha(bytes) });
});
