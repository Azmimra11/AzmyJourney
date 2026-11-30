# IndoWebsite CMS deployment

The Vite app is static. Its PHP endpoints are copied from `apps/vite/public/api/` to `dist/api/` during a production build and run on the same IndoWebsite account as the site.

## One-time cPanel setup

1. Back up the current `public_html` files before replacing the deployed build. Keep the existing `dist.zip` until the new site is confirmed working.
2. In cPanel → **MySQL Database Wizard**, create a dedicated database and user, then grant that user all privileges on that database. Keep the database name, username, and password private.
3. Copy `apps/vite/server/cms-config.php.example` to the account home directory as `cms-config.php` (alongside `public_html`, never inside it). Fill in the database values and replace `setup_key` with a private random string of at least 32 characters. Set the file permissions to `0600` if cPanel offers that option.
4. Build the Vite app and upload the contents of `apps/vite/dist/` into `public_html`, preserving the existing upload until the backup is complete. Ensure `public_html/api/cms.php` is processed as PHP, not offered as a download.
5. Open `/studio` over HTTPS. The first setup screen asks for the private setup key and a new Studio password (14 or more characters). The API creates the CMS tables on the first request. The setup key is only accepted before the first Studio password is created.
6. From the same browser that currently contains the AZMI Studio edits, review the draft and click **Publish changes**. That first publish copies its content and browser media to IndoWebsite, then makes that version public. Keep the original media files and cPanel backup until the live site has been checked from another device.

The first public CMS request creates three MySQL tables: `cms_documents`, `cms_admin`, and `cms_media`. Website content is stored as JSON in MySQL. Uploaded images, videos, and fonts are stored in the configured `storage_dir`, outside `public_html`; the API serves only published media to visitors. Unpublished media requires an authenticated Studio session.

Do not commit the real `cms-config.php`, database password, setup key, or Studio password. Do not put them in `VITE_*` variables or in chat. The current cPanel account uses PHP 7.4, so this endpoint avoids requiring a PHP version change for initial setup.

## Data flow

- **Save draft** uploads pending media, then saves the draft document to MySQL. Public pages keep rendering the previous published version.
- **Publish changes** uploads pending media, then atomically replaces the published document in MySQL. Open public pages check for a newer published revision every 15 seconds; newly opened pages load the current published document immediately.
- Media IDs remain stable when a file is replaced. Visitors continue receiving the prior published file until the new version is published.
- The first Publish from the browser containing the existing local Studio data migrates that browser's text and IndexedDB media. No other browser's local content is automatically merged.
