# nex_donatorsystem

A Tebex-integrated **donator shop** for FiveM (Qbox / qb-core), built around a React 18 + Tailwind UI on the OX design language. Players buy currency packages from your Tebex store, redeem the order number in-game, and spend their currency on vehicles, items, weapons, and limited-time deal bundles. Admins manage the entire catalogue from inside the game with no SQL gymnastics.

Made by **NEX Development | wreckzy**.

---

## Highlights

- **Drag-and-drop install** — the SQL schema auto-deploys on first start. No manual database step.
- **Real Tebex validation** — orders are verified server-side against the Tebex Plugin API; refunded and charged-back payments are rejected.
- **Race-safe redemption** — UNIQUE constraint + insert-before-credit pattern means a TBX order can never be claimed twice.
- **Atomic purchases** — conditional UPDATE against the wallet prevents double-spend; automatic refund on delivery failure.
- **Configurable brand** — rename the shop (`Config.ShopName`) and the currency (`Config.CurrencyName`) without touching code.
- **In-game admin panel** — create packages, custom categories, and limited-time deals; manage every online player's balance; live theme editor (colours, blur, background image, custom currency icon).
- **Discord webhooks** — purchases, redemptions, and admin actions logged with full context.
- **Rate-limited callbacks** — every NUI endpoint has a sliding-window cap, and forged admin calls trigger a strike system that drops the player after 5 attempts.

---

## Requirements

| Dependency | Why |
|---|---|
| **Qbox** (`qbx_core`) or **qb-core** | Player object, citizen id, vehicle table |
| **ox_lib** | Callbacks, notifications, asserts |
| **oxmysql** | Database driver |
| **ox_inventory** | Item / weapon delivery (highly recommended; falls back to framework AddItem if missing) |

A Tebex store with at least one **currency package** configured (and at least one customer's payment to test with).

---

## Installation

1. **Drop the folder** into your resources tree:
   ```
   resources/[assets]/nex_donatorsystem
   ```
2. **Add to server.cfg**:
   ```
   ensure nex_donatorsystem
   ```
3. **Start the server.** The schema module auto-creates these tables on first boot and seeds the four default categories:
   ```
   nex_donatorsystem
   nex_donatorsystem_items
   nex_donatorsystem_categories
   nex_donatorsystem_purchases
   nex_donatorsystem_deals
   nex_donatorsystem_redeems
   nex_donatorsystem_settings
   ```
   You should see this in the server console:
   ```
   [nex_donatorsystem][schema] 7/7 tables verified, 4 default categories seeded.
   [nex_donatorsystem] Loaded 0 items, 4 categories, 0 deals.
   ```

That's it for the install step. Everything else is configuration.

---

## Configuration

### `configs/config.lua` (shared)

The values you'll touch most:

| Field | Purpose |
|---|---|
| `Config.Locale` | Active language (`'en'`, `'de'`, `'es'`, `'fr'`, `'it'`, `'nl'`, `'pl'`, `'pt'`). |
| `Config.ShopName` | Display name in sidebar, page titles, webhooks. Default `'Donator Shop'`. |
| `Config.CurrencyName` | Display name of in-shop currency. Default `'Coins'`. Examples: `'Credits'`, `'Donator Points'`, `'Gems'`. |
| `Config.Command` | Chat command players use to open the shop. Default `'donatorshop'`. |
| `Config.Key` | Default keybind. Default `'F5'`. Each player can rebind via FiveM's Key Bindings menu. |
| `Config.Admins` | List of `license:xxx` identifiers that get the Admin tab + `/givecoins` + `/setcoins`. |
| `Config.TestDriveLocation` | World coords where the vehicle test-drive spawns. |
| `Config.DealResetHour` | Server hour (0-23) that wipes all active deals daily. |
| `Config.Logo` | Optional sidebar logo URL. |

### `configs/sv_config.lua` (server-only)

This is where the secrets live. **Never commit a real `TebexSecret` or webhook URL to a public repo.**

| Field | Purpose |
|---|---|
| `ServerConfig.TebexSecret` | Your Tebex **server key** (see below). |
| `ServerConfig.CoinPackages` | Map of Tebex package ID → currency amount. |
| `ServerConfig.CoinPerDollar` | Fallback rate for unmapped packages. `0` to require explicit mapping. |
| `ServerConfig.Webhooks` | Three Discord webhook URLs (`purchases`, `redeems`, `admin`). |
| `ServerConfig.WebhookName` / `WebhookAvatar` | Bot identity on embeds. |

---

## Connecting Tebex packages

This is the most important section. The flow is:

```
Player buys a package on your Tebex store  →
Tebex emails them a transaction ID (tbx-xxxxxx-xxxxxx)  →
Player opens the shop in-game, pastes the ID into Redeem  →
Server verifies the ID against Tebex Plugin API  →
Server looks up the package ID in ServerConfig.CoinPackages  →
Player's wallet is credited
```

### Step 1 — Find your Tebex server secret

1. Sign in to **https://creator.tebex.io**.
2. Click **Game Servers** in the left nav, then click your server.
3. Open the **Server Keys** section and click **Reveal** on the active key.
4. Copy the long alphanumeric string.
5. Paste it into `sv_config.lua`:
   ```lua
   ServerConfig.TebexSecret = 'YOUR_LONG_SECRET_HERE'
   ```

### Step 2 — Find each package's ID

1. In the Tebex creator panel, go to **Packages**.
2. Click the package you want to expose (e.g. "100 Coins").
3. The numeric package ID is shown on the package page (and in the URL).

### Step 3 — Wire up the map

Edit `ServerConfig.CoinPackages` in `sv_config.lua`:

```lua
ServerConfig.CoinPackages = {
    [6543210] = 100,    -- $1   package  →  100  currency
    [6543211] = 550,    -- $5   package  →  550  currency  (10% bonus)
    [6543212] = 1200,   -- $10  package  →  1200 currency  (20% bonus)
    [6543213] = 3500,   -- $25  package  →  3500 currency  (40% bonus)
}
```

### Step 4 (optional) — Fallback rate

For packages you didn't list, the script multiplies the order's USD amount by `CoinPerDollar`:

```lua
ServerConfig.CoinPerDollar = 100    -- $1 in cart  ->  100 currency
```

Set to `0` to force every package to be explicitly mapped (any unmapped purchase will error out cleanly with "Invalid order number").

### Step 5 — Restart and test

```
refresh
restart nex_donatorsystem
```

Buy any listed package on your store, copy the `tbx-xxx-xxx` order ID from the confirmation email, open the shop (`F5`), go to **Redeem**, paste it, and watch the wallet balance jump.

---

## Player flow (in-game)

| Action | Where |
|---|---|
| Open the shop | Press **F5** or type `/donatorshop` |
| Browse items | **Home** tab (filter by category, search by name/tag/description) |
| See active deals | Trending banner at the top of Home |
| Buy a vehicle / item / weapon | Click a card → confirm in the payment modal |
| Test-drive a vehicle | Open the payment modal → click **Test Drive** |
| Redeem a Tebex order | **Redeem** tab → paste the `tbx-xxx-xxx` ID → Confirm |
| Gift coins to a friend | **Redeem** tab → switch to **Gift Someone** → enter their server ID + TBX ID |

---

## Admin flow (in-game)

If your license is listed in `Config.Admins`, an **Admin** entry appears in the sidebar. It opens a 4-tab panel:

### Admin Center
Live stats: total packages, total sales, currency spent in the last 24 hours, active players. Plus recent-transaction feed and a top-selling list.

### Creator Center
Full CRUD over the shop catalogue:
- **+ Create Package** — vehicles, items, weapons, tools with images, tags, custom category, trending flag.
- **+ Create Category** — adds a custom tab in the navigation (e.g. "Battle Pass", "Seasonal").
- **+ Create Special Deal** — bundle 1-10 existing items at a discount with an expiry timer (max 7 days).
- **Clear All** — wipes packages, custom categories, and deals (destructive, gated by a confirmation modal).

### Player Management
Searchable table of every online player with their current balance. Two quick actions per row:
- **Give** — adds a fixed amount to their wallet.
- **Set** — overwrites their wallet to an exact amount.

Plus an activity log of every recent purchase and redemption.

### Customize UI
Live theme editor that persists to DB:
- Accent / background / text / error / card-border colours
- Background image URL + opacity + blur
- Card background opacity + border radius
- Custom currency icon (PNG/SVG URL)

---

## Console commands

```
givecoins <id> <amount>     # add currency to a player
setcoins  <id> <amount>     # overwrite a player's currency balance
```

Both work from the server console (always allowed) and from in-game chat (gated to `Config.Admins`).

---

## Discord webhooks

If you fill in `ServerConfig.Webhooks`, you'll get embedded log messages for every notable event:

| Event | Channel | Contains |
|---|---|---|
| 🛒 Item purchase | `purchases` | Buyer, item, price, new balance |
| 🔥 Deal purchase | `purchases` | Buyer, deal name, item list, price |
| 🎟️ Tebex redemption | `redeems` | Buyer, order ID, receiver (if gifted), amount, balance |
| ➕✏️🗑️ Admin CRUD | `admin` | Actor, action, target |
| 💰⚙️ Coin give / set | `admin` | Actor, target, old + new balance |

How to set up a webhook in Discord:
1. Right-click a channel → **Edit Channel**.
2. **Integrations** → **Webhooks** → **New Webhook**.
3. Copy the URL into the relevant slot in `sv_config.lua`.

All three slots can point at the same channel if you don't want to split them.

---

## Security model (what's protected and how)

| Vector | Mitigation |
|---|---|
| Double-spend (rapid double-click) | Conditional `UPDATE wallet SET coins = coins - ? WHERE coins >= ?` — single atomic operation. |
| Delivery failure leaves player charged | Automatic refund + balance push if delivery throws. |
| Same TBX order claimed twice | Pre-check + race-safe `INSERT` with `UNIQUE(redeem_key)` so simultaneous claims atomically reject the second. |
| Refunded / charged-back orders | Tebex payment status is inspected; anything matching `refund`, `chargeback`, `reversal`, or `dispute` is rejected. |
| NUI-spoofed admin calls | Admin license whitelist + strike system that drops the player after 5 forged attempts. |
| Brute-force on Tebex IDs | Sliding-window rate limit (3 redeems / 10s per source). |
| Tampered NUI price | All prices read from server-side cache; payload only carries the item ID. |
| SQL injection | Every query uses parameter binding via oxmysql; no concatenated user input. |

---

## Troubleshooting

**"Table 'nex_donatorsystem_items' doesn't exist"**
The schema bootstrap failed — usually a permission issue. Make sure the oxmysql user can `CREATE TABLE`. Or run `install/sql/install.sql` manually.

**"Tebex API returned status 404"**
The TBX order ID was rejected by Tebex. Check that the order is fully paid (not pending), and that your `TebexSecret` matches the store the player bought from.

**"This order has been refunded or charged back"**
Working as intended — the buyer reversed their payment. They keep nothing.

**"Slow down. Try again in a few seconds."**
You're hitting the per-source rate limit. This is by design; the message goes away after a few seconds.

**Admin tab missing**
Your `license:` is not in `Config.Admins`. Look it up with `tx admin lookup <name>` from the txAdmin console and paste it in.

---

## Rebuilding the UI

If you want to tweak the React UI, you need Bun:

```bash
cd web
bun install
bun run build    # emits to web/build/
```

`fxmanifest.lua` already serves `web/build/index.html` as the `ui_page`, so a rebuild is all that's needed.

---

## License & credits

Made with care by **NEX Development | wreckzy**.

The bundled OX design language and Inter / Roboto Mono typography are credited to their respective authors. The Tebex Plugin API integration follows the public spec at https://docs.tebex.io.
