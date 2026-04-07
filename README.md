# Inventory App

Browser-based inventory dashboard for importing Pretture inventory exports and visualizing stock by product, size, and store.

## Scripts

In the project directory, you can run:

### `npm start`

Starts the Create React App development server at `http://localhost:3000`.

### `npm run build`

Creates a production build in the `build/` folder.

### `npm run deploy`

Builds the app and publishes the `build/` folder to the `gh-pages` branch for GitHub Pages hosting.

## GitHub Pages

This repo is configured for GitHub Pages at:

`https://palnice-official.github.io/inventory-app`

### First-time publish

1. Install dependencies with `npm install`
2. Publish with `npm run deploy`
3. In the GitHub repository settings, open `Settings > Pages`
4. Set the source to `Deploy from a branch`
5. Select the `gh-pages` branch and the `/ (root)` folder

### Update the live site

Run `npm run deploy` again after pushing new changes.

## Notes

The app stores imported inventory data in the browser via `localStorage`. GitHub Pages only hosts the static frontend and does not provide shared server-side storage.
