# scarboroughgetaways.com

Static site for the Scarborough Loft and Hill Top Lodge. No build step.

- `index.html`, `the-scarborough-loft/`, `hill-top-lodge/`: the pages
- `css/site.css`, `js/site.js`: styles, gallery lightbox, sticky bar, booking iframe height
- `img/`: photos as webp, 1800px wide plus `-s` 900px versions
- `.htaccess`: redirects from the old WordPress URLs (Apache hosts only)

The Loft booking is an iframe of `https://book.scarboroughgetaways.com/book/the-loft?embed=1`.
The booking app only allows framing from `scarboroughgetaways.com` (CSP frame-ancestors),
so the calendar stays blank on localhost or any preview domain.

Preview locally: `python3 -m http.server 8090`
