# $WEN on Core

The website of $WEN. Plain HTML, CSS and JavaScript with nothing to build: open `public/index.html`, or serve the folder:

```
cd public && python3 -m http.server 8000
```

## Adding the contract and links

Everything is in `public/links.js`: contract address, buy link, chart, X and Telegram. Fill one in and its button appears. Empty ones stay hidden. While the contract is empty, the page tells visitors that no address is posted yet.

## Putting it online

On Cloudflare: Workers & Pages, Create, import this repository. Leave the build command empty and use `npx wrangler deploy` to deploy. `wrangler.jsonc` does the rest.

When the site has its own domain, change `og:image` in `public/index.html` to the full address (`https://your-domain/share.jpg`), so X and Telegram show the picture under shared links.

## Art

The cat art was supplied by the WEN team. The stickers in `public/stickers` are cut from it. The fonts are Montserrat and Instrument Sans (SIL Open Font License, copies in `public/fonts`).
