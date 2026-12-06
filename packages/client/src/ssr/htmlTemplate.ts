import type { Assets } from './render'

//Заполняемый через ssr html шаблон
export const htmlTemplate = (
  markup: string,
  state: string,
  antdStyleTags = '',
  assets: Assets = { js: '/assets/index.js', css: [] }
) => `
  <!DOCTYPE html>
  <html lang="ru">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Great Game</title>
      ${assets.css.map(href => `<link rel="stylesheet" href="${href}">`).join('\n      ')}
      ${antdStyleTags}
    </head>
    <body>
      <div id="root">${markup}</div>
      <script>window.__INITIAL_STATE__ = ${state}</script>
      <script type="module" src="${assets.js}"></script>
    </body>
  </html>
`
