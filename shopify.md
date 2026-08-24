# Shopify Dev Guide (Personal Reference)

My notes for setting up and working on Shopify theme projects in VS Code.

---

## 1. One-Time Setup

### Install Shopify CLI
```bash
npm install -g @shopify/cli @shopify/theme
```
> `@shopify/theme` gets bundled into `@shopify/cli` in newer versions — the deprecation warning is normal, ignore it.

Verify install:
```bash
shopify version
```

### Create a Shopify Partner account
- Go to [partners.shopify.com](https://partners.shopify.com) → sign up (free, no credit card)
- Choose **"Create and set up a new partner organization"**
- Fill in business info (can be anything for a solo learner — I used "MakiSync")

### Create a development store (practice store)
In the Partner Dashboard:
- **Stores → Add store → Create development store**
- Type: **Dev** (free, unlimited, for testing/practice — not for real sales)
- Store name → becomes `yourname.myshopify.com`
- ✅ Check **"Generate test data for store"** (adds sample products/orders)
- ❌ Leave **"Test a feature preview"** unchecked
- Shopify plan dropdown → doesn't cost anything on a dev store, just simulates a plan tier. **"Basic"** or **"Shopify"** is a safe default.

### Log in to the CLI
```bash
shopify auth login
```
Opens a browser to authenticate. Only needs to be done once (or after logging out).

---

## 2. Starting a New Theme Project

### Create the project folder
```bash
shopify theme init my-project-name
```
- This scaffolds a starter theme (Skeleton by default, or Dawn if specified).
- When asked *"Which LLM instruction file would you like to include?"* → pick based on what AI tooling you use in VS Code (Copilot, Claude, etc.), or **Skip** if none.

### Move into the project
```bash
cd my-project-name
```

---

## 3. Running the Local Dev Server

```bash
shopify theme dev --store=your-store-name.myshopify.com
```

- Replace `your-store-name` with your actual dev store's subdomain (check Partner Dashboard → Stores for the exact name).
- First run may ask for the **storefront password** — this is different from your Shopify login. Find/reset it at:
  `https://your-store-name.myshopify.com/admin/online_store/preferences`
  (or disable password protection there entirely since it's a private practice store)

Once running, it gives a local preview URL (usually `http://127.0.0.1:9292`) that:
- Shows your store live
- **Auto-reloads** whenever you save a file in VS Code (hot reload)

Stop the server anytime with `Ctrl + C` in the terminal.

---

## 4. Theme Folder Structure

```
layout/       → theme.liquid (main HTML wrapper for every page)
templates/    → JSON files defining page structure (index, product, collection, etc.)
sections/     → reusable, customizable page blocks (hero, footer, etc.)
snippets/     → small reusable code chunks, included into sections/templates
assets/       → CSS, JS, images, fonts
config/       → theme settings (settings_schema.json, settings_data.json)
locales/      → translation files
```

---

## 5. Key Concepts to Remember

- **Liquid** = Shopify's templating language. Pulls dynamic store data into HTML.
  - Objects: `{{ product.title }}`
  - Filters: `{{ product.price | money }}`
  - Tags: `{% if %}`, `{% for %}`, etc.
- **Sections & Schema** = the one genuinely new concept vs normal web dev. A `{% schema %}` JSON block at the bottom of a section file defines settings merchants can edit in the theme editor (text, colors, images) without touching code.
- **Styling, animations, layout** = 100% normal CSS/JS, same as any website. Nothing Shopify-specific about how you write styles.
- **Metafields/metaobjects** = custom structured data fields you can attach to products/pages beyond the defaults.

---

## 6. Useful Commands Cheat Sheet

| Command | What it does |
|---|---|
| `shopify auth login` | Log in to Shopify CLI |
| `shopify theme init <name>` | Scaffold a new theme project |
| `shopify theme dev --store=<store>.myshopify.com` | Run local dev server with hot reload |
| `shopify theme push` | Upload local theme to the connected store |
| `shopify theme pull` | Download theme from the store to local files |
| `shopify theme list` | List themes on the connected store |

---

## 7. VS Code Setup

- Extension: **"Shopify Liquid"** (by Shopify) — syntax highlighting + autocomplete for Liquid
- Optional: **Prettier** + `@shopify/prettier-plugin-liquid` for formatting `.liquid` files
- No special IDE needed — normal VS Code workflow otherwise

---

## 8. My Practice Store Info
*(fill in your own details here)*

- Store name: `maki-practice-store.myshopify.com`
- Local project folder: `C:\development\Shopify\maki-sync`
- Theme started from: Skeleton

---

## 9. Next Things to Learn
- [ ] Edit a section and see hot reload in action
- [ ] Customize colors/fonts/spacing in `assets/*.css`
- [ ] Add a custom section with schema settings
- [ ] Learn Storefront API / Admin API (GraphQL)
- [ ] Try `shopify theme push` to publish changes to the dev store