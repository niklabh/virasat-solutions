# Virasat Solutions website

Static website for **Virasat Solutions**: archival storage materials, customised preservation products and consultancy, based in Navi Mumbai. Live at **https://virasatsolutions.in** (GitHub Pages).

## Structure

| Page | File |
| --- | --- |
| Home | `index.html` |
| Collections we care for | `collections.html` |
| About Virasat (who we are, proprietor, registration) | `about.html` |
| Services | `services.html` |
| Products hub and catalogue PDF | `products.html` |
| Archival boxes and storage systems | `archival-boxes.html` |
| Sleeves, folders and envelopes | `folders-enclosures.html` |
| Photograph and film storage | `photo-storage.html` |
| Materials and technical specifications | `materials.html` |
| Standard dimensions | `standard-dimensions.html` |
| Knowledge Centre (article index and glossary) | `knowledge-centre.html` |
| Knowledge Centre articles | `knowledge-*.html` |
| Contact (form, map, WhatsApp) | `contact.html` |
| Not-found page | `404.html` |

- `css/style.css`: all styles
- `js/main.js`: navigation, lightbox and enquiry form (the form settings are at the top of this file)
- `assets/img/products/`: product photos (`name.webp` is the full image, `name-sm.webp` the thumbnail)
- `assets/img/brand/`: logo and default social-share image
- `assets/img/og/`: per-page social-share images (1200×630 JPEG)
- `assets/docs/`: product catalogue PDF
- `scripts/sync-layout.py`: copies the header and footer from `index.html` into every other page
- `scripts/build-sitemap.py`: rebuilds `sitemap.xml` (pages plus product photos)
- `CNAME`: custom domain for GitHub Pages
- `clientdata/`: original client files. This folder is git-ignored and never published.

## Changing the header or footer

The header and footer are copied into every page. Edit them in `index.html`, then run:

```sh
python3 scripts/sync-layout.py
```

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Pushing to `main` publishes the site automatically through GitHub Pages.

## Enquiry form

GitHub Pages cannot run server code, so the form has two buttons and needs no backend:

- **Send on WhatsApp** opens WhatsApp (app or web) with the enquiry typed out, ready to send to +91 98117 52604.
- **Send by Email** opens a Gmail compose window (new tab) on desktop, or the phone's email app on mobile, with the subject and message filled in. The confirmation message also offers the visitor's own email app and the plain address.

Optional: to have the email button deliver enquiries directly instead of opening an email app, create a free [Web3Forms](https://web3forms.com) access key for `virasatsolutions.india@gmail.com` and paste it into `SITE.accessKey` in `js/main.js`.

## Adding a product photo

```sh
magick "original.png" -resize "1200x1200>" -strip -quality 80 assets/img/products/my-product.webp
magick "original.png" -resize "640x640>"  -strip -quality 76 assets/img/products/my-product-sm.webp
```

Then add the image to the product card (copy an existing card as a pattern) and run `python3 scripts/build-sitemap.py`.
