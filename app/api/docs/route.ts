import { isSwaggerEnabled } from '@/lib/swagger'

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Sales API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({ url: '/api/openapi', dom_id: '#swagger-ui' })
  </script>
</body>
</html>`

export async function GET() {

    if (!isSwaggerEnabled()) {
      return Response.json({ error: 'Not found'}, { status: 404})
    }
    
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}