# Kisello

Site for Kisello.PRO.

GitHub Pages serves the client snapshot at / and a separate preview at /prototype/. Publish changes to prototype/ first. Update the root only after Alisa confirms approval from Nastya. Keep demo forms, draft notices and noindex in the preview only. The client site uses direct calls and MAX links.

## Local preview

Open `index.html` in a browser, or run:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deployment

The repository includes a GitHub Actions workflow template for SFTP deployment to Timeweb.
Fill these repository secrets before enabling automated deploy:

- `TIMEWEB_HOST`
- `TIMEWEB_USER`
- `TIMEWEB_PASSWORD`
- `TIMEWEB_TARGET`

`TIMEWEB_TARGET` should be the document root for the domain, for example:
`/home/c/cs57897/example.com/public_html`
