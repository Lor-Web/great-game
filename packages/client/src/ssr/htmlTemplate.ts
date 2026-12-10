import type { Assets } from './render'

export const htmlTemplate = (
  markup: string,
  state: string,
  antdStyleTags = '',
  assets: Assets = { js: '/assets/index.js', css: [] }
) => `
  <!DOCTYPE html>
  <html lang="ru">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Great Game</title>
      <link rel="icon" type="image/svg+xml" href="/vite.svg" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet" />
      ${assets.css.map(href => `<link rel="stylesheet" href="${href}" />`).join('\n      ')}
      ${antdStyleTags}
    </head>
    <body>
      <div id="root">${markup}</div>
      <script>window.__INITIAL_STATE__ = ${state}</script>
      <script type="module" src="${assets.js}"></script>
    </body>
  </html>
`
