# Virasat Solutions website

Static website for **Virasat Solutions**: archival storage materials, customised preservation products and consultancy, based in Navi Mumbai. Live at **https://virasatsolutions.in** (GitHub Pages).

## Structure

| Page | File |
| --- | --- |
| Home | `index.html` |
| About Us (vision, mission, objectives, registration certificate) | `about.html` |
| Services | `services.html` |
| Products hub and material options | `products.html` |
| Archival storage boxes and standard sizes | `archival-boxes.html` |
| Folders, envelopes and enclosures | `folders-enclosures.html` |
| Photograph and film storage (sleeves, album pages) | `photo-storage.html` |
| Knowledge Centre (articles and glossary) | `knowledge-centre.html` |
| Contact (form, map, WhatsApp) | `contact.html` |
| Not-found page | `404.html` |

- `css/style.css`: all styles
- `js/main.js`: navigation, lightbox and enquiry form (the form settings are at the top of this file)
- `assets/img/products/`: product photos (`name.webp` is the full image, `name-sm.webp` the thumbnail)
- `assets/img/brand/`: logo, social-share image and registration certificate image
- `assets/docs/`: registration certificate PDF
- `CNAME`: custom domain for GitHub Pages
- `clientdata/`: original client files. This folder is git-ignored and never published.

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Pushing to `main` publishes the site automatically through GitHub Pages.

## Enquiry form

GitHub Pages cannot run server code, so the form uses [Web3Forms](https://web3forms.com):

1. Create an access key for `virasatsolutions.india@gmail.com`.
2. Paste it into `SITE.accessKey` in `js/main.js`.

Until a key is set, the form opens the visitor's email app with the enquiry pre-filled.

## Adding a product photo

```sh
magick "original.png" -resize "1200x1200>" -strip -quality 80 assets/img/products/my-product.webp
magick "original.png" -resize "640x640>"  -strip -quality 76 assets/img/products/my-product-sm.webp
```

Then replace the `placeholder` block in the product card with an image (copy an existing card as a pattern).
