/* SQL COMMAND (CREATE TABLE)
CREATE TABLE IF NOT EXISTS Messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
*/






// HEADERS
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

      
    // IMPORTANT DO NOT REMOVE IT
    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }



    

      
      // WRITE DATA
      if (url.pathname === "/write" && request.method === "POST") {
        const body = await request.json();
        const result = await env.DB.prepare("INSERT INTO Messages (data) VALUES (?)").bind(JSON.stringify(body)).run();
        return response({
          success: true,
          id: result.meta.last_row_id
        });
      }

      // READ SPECIFIC DATA
      if (url.pathname === "/readkey" && request.method === "GET") {
        const id = Number(url.searchParams.get("id"));
        const result = await env.DB.prepare("SELECT * FROM Messages WHERE id = ?").bind(id).first();
        if (!result) {
          return response({ success: false, data: null });
        }
        return response({
          success: true,
          data: JSON.parse(result)
        });
      }
      
      // READ DATA
      if (url.pathname === "/read" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT * FROM Messages ORDER BY id DESC"
        ).all();

        return response({
          success: true,
          data: results
        });
      }

      // DELETE DATA
      if (url.pathname === "/delete" && request.method === "DELETE") {
        const id = Number(url.searchParams.get("id"));
        if (!Number.isInteger(id) || id <= 0) {
          return response({ error: "Invalid ID" }, 400);
        }
        const result = await env.DB.prepare("DELETE FROM Messages WHERE id = ?").bind(id).run();
        return response({
          success: true,
          deleted: result.meta.changes > 0
        });
      }

    // CHECK DATABASE EXISTANCE
    if (url.pathname === "/check") {
        return new Response(JSON.stringify({
            database_exists: !!env.DB,
            available_bindings: Object.keys(env)
        }), { 
            headers 
        });
    }



    return new Response("404: Not Found", { headers });
  }
};
