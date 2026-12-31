# Daylight Graduation Attires

This is the editable HTML, CSS and JavaScript storefront. No build step or package installation is required.

## Run locally

From the extracted folder containing this README, run either command.

    python3 -m http.server 8000 --bind 127.0.0.1 --directory dist

    php -S 127.0.0.1:8000 -t dist

Open http://127.0.0.1:8000/ or visit http://127.0.0.1:8000/#shop for the catalogue.

## Edit the site

- dist/index.html loads the scripts, fonts and styles.
- dist/app.js handles the catalogue, institutions, hero slides, navigation and shopping interactions.
- dist/motion.js contains WebGL effects. dist/icons.js contains the icon artwork.
- dist/style.css and dist/studio.css set the main layout. dist/shop.css styles the shop. dist/finish.css loads last for typography and animation refinements.
- dist/assets contains photos, logos, fonts and font licences. See institution-sources.md for university artwork credits.

## Hosting

Copy the contents of dist into the web root, preserving the assets directory. For cPanel, use an empty document root or back up existing files first.

This is a frontend prototype. Browser storage is local to each browser. Checkout is simulated. Use test data only. Connect a backend and payment provider before accepting real orders.
