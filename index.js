/* SQL COMMAND (CREATE TABLE)
CREATE TABLE IF NOT EXISTS Messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
*/






// CORS HEADERS
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

      
    // IMPORTANT DO NOT REMOVE IT
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }



    // WRITE DATA
    if (url.pathname === "/write" && request.method === "POST") {
      const body = await request.json();
      const result = await env.DB.prepare("INSERT INTO Messages (data) VALUES (?)").bind(JSON.stringify(body)).run();
      return new Response(JSON.stringify({ success: true, id: result.meta.last_row_id }), { status: 403, headers: { "Content-Type": "application/json", ...CORS }});
    }
      
    
    // READ SPECIFIC DATA
    if (url.pathname === "/readkey" && request.method === "GET") {
      const id = Number(url.searchParams.get("id"));
      const result = await env.DB.prepare("SELECT * FROM Messages WHERE id = ?").bind(id).first();
      if (!result) {
        return new Response(JSON.stringify({ success: false, data: null }), { status: 404, headers: { "Content-Type": "application/json", ...CORS }});
      }
      return new Response(JSON.stringify({ success: true, data: { ...JSON.parse(result) }}), { status: 200, headers: { "Content-Type": "application/json", ...CORS }});
    }
      
      
    // READ DATA
    if (url.pathname === "/read" && request.method === "GET") {
      const { results } = await env.DB.prepare("SELECT * FROM Messages ORDER BY id DESC").all();
      return new Response(JSON.stringify({ success: true, data: results }), { status: 200, headers: { "Content-Type": "application/json", ...CORS }});
    }

      
    // DELETE DATA
    if (url.pathname === "/delete" && request.method === "DELETE") {
      const id = Number(url.searchParams.get("id"));
      if (!id || !Number.isInteger(id) || id <= 0) {
          return new Response(JSON.stringify({ error: "Invalid ID" }), { status: 400, headers: { "Content-Type": "application/json", ...CORS }});
      }
      const result = await env.DB.prepare("DELETE FROM Messages WHERE id = ?").bind(id).run();
      return new Response(JSON.stringify({ success: true, deleted: result.meta.changes > 0 }), { status: 200, headers: { "Content-Type": "application/json", ...CORS }});
    }

      
    // CHECK DATABASE EXISTANCE
    if (url.pathname === "/check") {
        return new Response(JSON.stringify({ database_exists: !!env.DB, available_bindings: Object.keys(env) }), { status: 200, headers: { "Content-Type": "application/json", ...CORS }});
    }



    return new Response("404: Not Found", { status: 404, headers: { "Content-Type": "text/plain", ...CORS }});
  }
};
