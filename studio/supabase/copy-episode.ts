// Copies one station file from Cloudflare R2 to Backblaze B2 or Tigris, in 8 MB pieces, so the movie fits too.
// Body: {"name":"road-to-new-york","to":"b2"}. If the answer has `more`, send that object as the next body until it says `stored`.
// The source is fixed and nothing is ever overwritten. Keys are secrets of this function, see studio/README.md.
import { AwsClient } from "npm:aws4fetch@1.0.20";

const SOURCE = "https://shattered-pwa.nthntjrn.workers.dev/api/media/";
const PART = 8 * 1024 * 1024, BUDGET = 45_000;
const say = (data: unknown, status = 200) => Response.json(data, { status });
const STORES: Record<string, string> = { b2: "B2", tigris: "TIGRIS" };
const tag = (xml: string, name: string) => xml.match(new RegExp(`<${name}>([^<]*)</${name}>`))?.[1] ?? "";

Deno.serve(async (req) => {
  const start = Date.now();
  const { name, to, upload, part } = await req.json().catch(() => ({}));
  if (typeof name !== "string" || !/^[a-z0-9-]{1,80}$/.test(name)) return say({ error: "Bad episode name." }, 400);
  const prefix = Object.hasOwn(STORES, to) ? STORES[to] : null;
  if (!prefix) return say({ error: "`to` is b2 or tigris." }, 400);
  if (upload !== undefined && (typeof upload !== "string" || !Number.isInteger(part) || part < 1 || part > 10000)) return say({ error: "Bad upload." }, 400);
  const env = (k: string) => Deno.env.get(`${prefix}_${k}`)?.trim();
  const accessKeyId = env("KEY_ID"), secretAccessKey = env("SECRET"), bucket = env("BUCKET");
  const host = to === "tigris" ? "t3.storage.dev" : env("ENDPOINT")?.replace(/^https:\/\//, "").replace(/\/+$/, "");
  if (!accessKeyId || !secretAccessKey || !bucket || !host) return say({ error: `${prefix} is not set up yet.` }, 503);
  const region = to === "tigris" ? "auto" : host.split(".")[1];
  const s3 = new AwsClient({ accessKeyId, secretAccessKey, region, service: "s3", retries: 2 });
  const file = `${name}.mp4`, url = `https://${host}/${bucket}/${file}`;
  const call = async (method: string, query = "", body?: BodyInit, headers: Record<string, string> = {}) => {
    const r = await s3.fetch(url + query, { method, body, headers: { "X-Amz-Content-Sha256": "UNSIGNED-PAYLOAD", ...headers } });
    if (r.ok || (method === "HEAD" && r.status === 404)) return r;
    throw new Error(`${prefix} answered ${r.status} ${tag(await r.text(), "Code")}`);
  };
  const from = SOURCE + encodeURIComponent(`video/programs/${file}`);
  const piece = (n: number) => fetch(from, { headers: { Range: `bytes=${(n - 1) * PART}-${n * PART - 1}` } });

  try {
    if ((await call("HEAD")).ok) return say({ error: "Already there." }, 409);
    let id = upload as string | undefined, n = id ? part : 1, total = 0;
    do {
      const r = await piece(n);
      if (r.status !== 206) return say({ error: `Cloudflare answered ${r.status}.` }, 502);
      total = Number(r.headers.get("content-range")?.split("/")[1]);
      const bytes = await r.arrayBuffer(), want = Math.min(PART, total - (n - 1) * PART);
      if (!total || bytes.byteLength !== want) throw new Error("A piece from Cloudflare was cut short.");
      id ??= tag(await (await call("POST", "?uploads", undefined, { "Content-Type": "video/mp4", "Cache-Control": "public, max-age=31536000" })).text(), "UploadId");
      if (!id) throw new Error("No upload id.");
      await call("PUT", `?partNumber=${n}&uploadId=${encodeURIComponent(id)}`, bytes);
      n++;
      if ((n - 1) * PART < total && Date.now() - start > BUDGET) return say({ more: { name, to, upload: id, part: n } });
    } while ((n - 1) * PART < total);

    const q = `?uploadId=${encodeURIComponent(id)}`, list = await (await call("GET", q)).text();
    const parts = [...list.matchAll(/<Part>([\s\S]*?)<\/Part>/g)].map((m) => ({ n: Number(tag(m[1], "PartNumber")), etag: tag(m[1], "ETag") })).sort((a, b) => a.n - b.n);
    if (parts.length !== n - 1) throw new Error(`Only ${parts.length} of ${n - 1} pieces arrived.`);
    const done = await (await call("POST", q, `<CompleteMultipartUpload>${parts.map((p) => `<Part><PartNumber>${p.n}</PartNumber><ETag>${p.etag}</ETag></Part>`).join("")}</CompleteMultipartUpload>`)).text();
    if (done.includes("<Error>")) throw new Error(`${prefix} could not join the pieces: ${tag(done, "Code")}`);
    const size = Number((await call("HEAD")).headers.get("content-length"));
    return size === total ? say({ stored: file, to, size }) : say({ error: `Wrong size: ${size} instead of ${total}.` }, 502);
  } catch (err) {
    return say({ error: (err as Error).message }, 502);
  }
});
