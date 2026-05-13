// Returns HTML or JSON depending on the request's Accept header
const notFound = (req, res, next) => {
  if (req.accepts('html')) {
    return res.status(404).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>404 Not Found</title>
        <style>
          body { font-family: sans-serif; text-align: center; padding: 80px; color: #333; }
          h1   { font-size: 4rem; margin-bottom: 0; }
          p    { color: #888; }
        </style>
      </head>
      <body>
        <h1>404</h1>
        <p>The route <strong>${req.originalUrl}</strong> does not exist on this server.</p>
      </body>
      </html>
    `);
  }

  return res.status(404).json({ error: '404 Not Found' });
};

module.exports = notFound;
