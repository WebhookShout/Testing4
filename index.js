export default {
  async fetch(request, env) {
    return Response.json({
      database_exists: !!env.DB,
      database_type: typeof env.DB
    });
  }
};
