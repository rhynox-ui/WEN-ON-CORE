# $WEN on Core

The website of $WEN. Plain HTML, CSS and JavaScript with nothing to build: open `public/index.html`, or serve the folder:

```
cd public && python3 -m http.server 8000
```

## Adding the contract and links

Everything is in `public/links.js`: contract address, buy link, chart, X and Telegram. Fill one in and its button appears. Empty ones stay hidden. While the contract is empty, the page tells visitors that no address is posted yet.

## Putting it online

On Cloudflare: Workers & Pages, Create, import this repository. Leave the build command empty and use `npx wrangler deploy` to deploy. `wrangler.jsonc` does the rest.

The site lives at https://wencore.online. Add the domain to the same Cloudflare account, then connect it to the Worker in Settings, Domains & Routes. The address is written in the `og:` and `canonical` lines of `public/index.html`; change it there if the domain ever changes.

## Art

The cat art was supplied by the WEN team. The gallery pictures in `public/gallery` are cut from it. The fonts are Montserrat and Instrument Sans (SIL Open Font License, copies in `public/fonts`).

Languages: `public/lang/<code>.json` (12 with English). After changing any English text, change it in every file and run `node --test test/lang.test.mjs`.
