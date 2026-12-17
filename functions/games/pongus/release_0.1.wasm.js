// Pongus's engine (release_0.1.wasm) is too big for Pages' 25 MiB file limit, so the
// build stores it brotli-compressed as release_0.1.wasm.br. Serve it under the original
// name, already compressed, with the headers Godot's threaded web build needs.
export async function onRequestGet({ request, env, next }) {
  const url = new URL(request.url);
  url.pathname += ".br";
  const asset = await env.ASSETS.fetch(url);
  if (!asset.ok) return next();
  return new Response(asset.body, {
    encodeBody: "manual",
    headers: {
      "Content-Type": "application/wasm",
      "Content-Encoding": "br",
      "Cache-Control": "public, max-age=86400",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
