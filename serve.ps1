$root = "C:\Users\Dhaval\portfolio-website"
$listener = [System.Net.HttpListener]::new()
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notmatch '^127\.' -and $_.IPAddress -notmatch '^169\.254\.' } | Select-Object -First 1).IPAddress
$prefixes = @("http://localhost:8080/", "http://127.0.0.1:8080/")
if ($ip) {
  $prefixes += "http://$ip:8080/"
}
foreach ($prefix in $prefixes) {
  try {
    $listener.Prefixes.Add($prefix)
  } catch {
    Write-Host ("Skipping prefix {0}: {1}" -f $prefix, $_.Exception.Message)
  }
}
$listener.Start()
Write-Host "Serving $root at http://localhost:8080/"
if ($ip) {
  Write-Host "Also available at http://$ip:8080/"
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $requestPath = $context.Request.Url.AbsolutePath

    if ($context.Request.HttpMethod -eq 'POST' -and $requestPath -eq '/create-page') {
      $reader = [System.IO.StreamReader]::new($context.Request.InputStream)
      $body = $reader.ReadToEnd()
      $reader.Dispose()
      $payload = $body | ConvertFrom-Json
      $slug = ($payload.slug -replace '[^a-z0-9]+', '-').ToLowerInvariant().Trim('-')
      $pageName = if ($payload.title) { [string]$payload.title } else { $slug }
      if (-not $slug) {
        $context.Response.StatusCode = 400
        $buffer = [System.Text.Encoding]::UTF8.GetBytes('Invalid page data')
        $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
        $context.Response.Close()
        continue
      }

      $pageFile = Join-Path $root ("{0}.html" -f $slug)
      if (Test-Path $pageFile) {
        $context.Response.StatusCode = 409
        $buffer = [System.Text.Encoding]::UTF8.GetBytes('Page already exists')
        $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
        $context.Response.Close()
        continue
      }

      $template = @"
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>$pageName</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="hero">
      <nav class="nav container">
        <a href="index.html" class="logo">KADX</a>
        <div class="nav-links" id="siteNavLinks"></div>
      </nav>
      <div class="container" style="padding: 2rem 0 4rem;">
        <h1>$pageName</h1>
        <p class="hero-text">This page was created from the website editor.</p>
      </div>
    </header>
    <main class="container" style="padding-bottom: 4rem;">
      <p class="section-text">Add your content here.</p>
    </main>
    <footer class="footer">
      <div class="container footer-content">
        <p>© 2026 KADX - Consultancy & Services.</p>
      </div>
    </footer>
    <script src="page-runtime.js"></script>
  </body>
</html>
"@
      [System.IO.File]::WriteAllText($pageFile, $template)
      $context.Response.StatusCode = 201
      $buffer = [System.Text.Encoding]::UTF8.GetBytes('{"ok":true}')
      $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
      $context.Response.Close()
      continue
    }

    if ($context.Request.HttpMethod -eq 'POST' -and $requestPath -eq '/delete-page') {
      $reader = [System.IO.StreamReader]::new($context.Request.InputStream)
      $body = $reader.ReadToEnd()
      $reader.Dispose()
      $payload = $body | ConvertFrom-Json
      $slug = ($payload.slug -replace '[^a-z0-9]+', '-').ToLowerInvariant().Trim('-')
      if (-not $slug) {
        $context.Response.StatusCode = 400
        $buffer = [System.Text.Encoding]::UTF8.GetBytes('Invalid page data')
        $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
        $context.Response.Close()
        continue
      }

      $pageFile = Join-Path $root ("{0}.html" -f $slug)
      if (Test-Path $pageFile) {
        Remove-Item $pageFile -Force
      }

      $context.Response.StatusCode = 200
      $buffer = [System.Text.Encoding]::UTF8.GetBytes('{"ok":true}')
      $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
      $context.Response.Close()
      continue
    }

    if ($requestPath -eq "/") { $requestPath = "/index.html" }

    $localPath = [System.IO.Path]::GetFullPath((Join-Path $root $requestPath.TrimStart("/")))
    if (-not $localPath.StartsWith([System.IO.Path]::GetFullPath($root))) {
      $context.Response.StatusCode = 403
      $buffer = [System.Text.Encoding]::UTF8.GetBytes("Forbidden")
      $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
      $context.Response.Close()
      continue
    }

    if (Test-Path $localPath -PathType Leaf) {
      $contentType = "text/html"
      switch ([System.IO.Path]::GetExtension($localPath)) {
        ".css" { $contentType = "text/css" }
        ".js" { $contentType = "application/javascript" }
        ".png" { $contentType = "image/png" }
        ".jpg" { $contentType = "image/jpeg" }
        ".svg" { $contentType = "image/svg+xml" }
      }

      $content = [System.IO.File]::ReadAllBytes($localPath)
      $context.Response.ContentType = $contentType
      $context.Response.ContentLength64 = $content.Length
      $context.Response.OutputStream.Write($content, 0, $content.Length)
      $context.Response.Close()
    } else {
      $context.Response.StatusCode = 404
      $buffer = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
      $context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
      $context.Response.Close()
    }
  }
}
finally {
  $listener.Stop()
  $listener.Close()
}
