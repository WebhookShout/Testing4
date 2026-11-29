export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    
    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };

    const response = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers
      });

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    try {
      // CHECK DATABASE
      if (url.pathname === "/check") {
        return Response.json({
          database_exists: !!env.DB,
          available_bindings: Object.keys(env)
        });
      }
      
      // WRITE DATA
      if (url.pathname === "/write" && request.method === "POST") {
        const body = await request.json();

        if (!body.message) {
          return response({ error: "Message is required" }, 400);
        }

        const result = await env.DB.prepare(
          "INSERT INTO Messages (message) VALUES (?)"
        ).bind(body.message).run();

        return response({
          success: true,
          id: result.meta.last_row_id
        });
      }

      // READ SPECIFIC DATA
      if (url.pathname === "/readkey" && request.method === "GET") {
        const id = Number(url.searchParams.get("id"));
        if (!Number.isInteger(id) || id <= 0) {
          return response({ error: "Invalid ID" }, 400);
        }
        const result = await env.DB.prepare("SELECT * FROM Messages WHERE id = ?").bind(id).first();
        return response({
          success: true,
          data: result || null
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

        const result = await env.DB.prepare(
          "DELETE FROM Messages WHERE id = ?"
        ).bind(id).run();

        return response({
          success: true,
          deleted: result.meta.changes > 0
        });
      }

      return response({ error: "Not Found" }, 404);

    } catch (error) {
      return response({
        success: false,
        error: error.message
      }, 500);
    }
  }
};
