# nexdev_donatorsystem

A Tebex-integrated **donator shop** for FiveM (Qbox / qb-core / ESX). Your players buy currency packages from your Tebex store, redeem the order number in-game, and spend the currency on vehicles, items, weapons, and limited-time deal bundles. You manage the catalogue from a polished in-game admin panel — no SQL editing, no script changes.
---

## Features

- **Real Tebex integration** — orders are validated against Tebex; refunded and charged-back payments are rejected automatically.
- **Drag-and-drop install** — the database tables create themselves on first start. No `.sql` files to run.
- **In-game admin panel** — create / edit / delete packages, custom categories, and special deals from inside the shop.
- **Customisable currency name** — call it "Coins", "Credits", "Donator Points", "Gems", "Tokens"... anything.
- **Customisable shop name** — "Donator Shop", "Premium Store", "VIP Shop", whatever fits your server.
- **Discord webhook logs** — every purchase, redemption, and admin action posted to the channels you choose.
- **Live theme editor** — colours, background image, blur, currency icon, all editable in-game.
- **Trending deals** — bundle items at a discount with a countdown timer.
- **Gift system** — players can gift coin packages to other online players.
- **Test drive** — players can take a vehicle for a spin before committing.

---

## Requirements

| Dependency | Notes |
|---|---|
| **Qbox** (`qbx_core`) **or** **qb-core** **or** **ESX** (`es_extended`) | Auto-detected. Any of the three works out of the box. |
| **ox_lib** | Notifications, callbacks. |
| **oxmysql** | Database driver. |
| **ox_inventory** | Recommended for item / weapon delivery on every framework (script falls back to native inventory if missing). |
| Any vehicle-keys script *(optional)* | Auto-detected — see below. |

A Tebex store with at least one currency package set up.

### Vehicle keys (auto-detected, optional)

Whenever a player buys a vehicle or starts a test drive, the script
automatically hands them keys via whichever keys script is running
on your server. No config needed — turn it off with
`Config.GiveVehicleKeys = false` if you handle ownership another
way. Supported out of the box:

- `qbx_vehiclekeys` (Qbox default)
- `qb-vehiclekeys` (QBCore default)
- `wasabi_carlock` / `MrNewbVehicleKeys`
- `qs-vehiclekeys`
- `Renewed-Vehiclekeys`
- `mk_vehiclekeys`
- `t1ger_keys` (owned keys on purchase, temporary keys on test drives)
- `mono_carkeys`
- jaksam's `vehicles_keys` (`'owned'` on purchase, `'temporary'` on test drives)
- `F_RealCarKeysSystem`
- `cd_garage` built-in key system

Test-drive keys are temporary and revoked when the drive ends. Purchased
vehicles land in any garage script reading `owned_vehicles` (ESX) /
`player_vehicles` (QB / Qbox) — every routing column the table has
(`parking`/`stored`, `garage`/`state`, `in_garage`, `parked_state`, …) is
filled automatically, and `Config.VehicleGarage` picks the garage name.

---

## Installation

1. Drop the `nexdev_donatorsystem` folder into your resources tree, e.g.:
   ```
   resources/[assets]/nexdev_donatorsystem
   ```
2. Add to your `server.cfg`:
   ```
   ensure nexdev_donatorsystem
   ```
3. Start the server. The database tables will create themselves on first boot and you'll see this in the console:
   ```
   [nexdev_donatorsystem][schema] 7/7 tables verified, 4 default categories seeded.
   [nexdev_donatorsystem] Loaded 0 items, 4 categories, 0 deals.
   ```

That's it. Now jump into the configuration.

---

## Configuration

There are **only two files** you ever need to touch:

### `configs/config.lua`

| Option | What it does |
|---|---|
| `Config.Locale` | Language. `'en'` `'de'` `'es'` `'fr'` `'it'` `'nl'` `'pl'` `'pt'`. |
| `Config.ShopName` | Display name of the shop. Default `'Donator Shop'`. |
| `Config.CurrencyName` | Name of the in-shop currency. Default `'Coins'`. |
| `Config.Command` | Chat command players type to open the shop. Default `'donatorshop'`. |
| `Config.Key` | Default keybind. Default `'F5'`. (Each player can rebind via FiveM's Key Bindings menu.) |
| `Config.Admins` | Table of `license:xxx` identifiers that get the Admin panel and the `/givecoins` / `/setcoins` commands. |
| `Config.TestDriveLocation` | World coords where the test-drive vehicle spawns. |
| `Config.DealResetHour` | Hour of the day (0–23) when all active deals get wiped. Default `0` (midnight). |
| `Config.Logo` | Optional sidebar logo URL. Leave empty for the default. |

### `configs/sv_config.lua`

This is server-only — your secrets live here.

| Option | What it does |
|---|---|
| `ServerConfig.TebexSecret` | Optional explicit override. By default the script reads the standard `sv_tebexSecret` convar — leave this blank unless you need to override. |
| `ServerConfig.CoinPackages` | Map of Tebex package IDs → how much currency each one grants. |
| `ServerConfig.CoinPerDollar` | Fallback rate for any package not listed above. Set to `0` to require every package to be explicitly mapped. |
| `ServerConfig.Webhooks` | Three Discord webhook URLs (`purchases`, `redeems`, `admin`). All optional. |

---

## Connecting Tebex packages

This is the part that actually wires up real money to in-game currency. Take a minute and do it carefully.

### Step 1 — Set your Tebex server secret as a convar

The script reads the standard `sv_tebexSecret` convar that Tebex's official FiveM integration uses, so you set it once in `server.cfg` and never touch the config file:

1. Sign in to **https://creator.tebex.io**
2. **Game Servers** → click your server
3. **Server Keys** → click **Reveal** on the active key
4. Add this line to your `server.cfg` (above the `ensure nexdev_donatorsystem` line):
   ```
   sv_tebexSecret "paste-your-long-secret-here"
   ```

Restart the server. That's it — the script picks it up automatically.

> ℹ️ If you'd rather hard-code it (e.g. for a staging server with a different secret), put it in `ServerConfig.TebexSecret` in `sv_config.lua` and it'll override the convar.

### Step 2 — Find each package's ID

1. Sign in at **https://creator.tebex.io**
2. Left sidebar → **Packages**
3. Click the package you want to expose (e.g. "100 Coins")
4. Look at the **browser URL bar** — it'll be:
   ```
   https://creator.tebex.io/packages/PACKAGE_ID
   ```
   That numeric chunk on the end is the ID. Example: `https://creator.tebex.io/packages/6543210` → package ID is `6543210`.

The ID is also shown inside the **Package Information** section at the top of the edit page.

### Step 3 — Map packages to currency

Edit `ServerConfig.CoinPackages` in `sv_config.lua`. Each entry is `[package_id] = currency_amount`:

```lua
ServerConfig.CoinPackages = {
    [6543210] = 100,    -- $1   package  →  100  currency
    [6543211] = 550,    -- $5   package  →  550  currency  (10% bonus)
    [6543212] = 1200,   -- $10  package  →  1200 currency  (20% bonus)
    [6543213] = 3500,   -- $25  package  →  3500 currency  (40% bonus)
}
```

### Step 4 — (Optional) fallback rate

If you don't want to list every package, set a flat rate. Anything not in `CoinPackages` will use this:

```lua
ServerConfig.CoinPerDollar = 100     -- every $1 = 100 currency
```

Set this to `0` if you want to be strict and require every package to be listed.

### Step 5 — Restart and test

In your server console:
```
refresh
restart nexdev_donatorsystem
```

Buy any listed package from your Tebex store, copy the `tbx-xxxxx-xxxxx` order ID from the confirmation email, open the shop (`F5`), go to **Redeem**, paste it, and the currency will land in your wallet.

---

## Player guide

| What players do | How |
|---|---|
| Open the shop | Press **F5** or type `/donatorshop` |
| Browse | **Home** tab — filter by category, search by name / tag / description |
| See active deals | Trending banner at the top of Home |
| Buy something | Click the card → review in the payment modal → **Confirm** |
| Test drive a vehicle | Open a vehicle's payment modal → click **Test Drive** |
| Redeem a Tebex order | **Redeem** tab → paste `tbx-xxxxx-xxxxx` → **Confirm** |
| Gift currency to a friend | **Redeem** tab → switch to **Gift Someone** → enter their server ID + TBX order ID |

---

## Admin guide

If your license is in `Config.Admins`, an **Admin** entry appears in the sidebar. It opens a 4-tab panel.

### Admin Center
At-a-glance stats: total packages, total sales, currency spent in the last 24 hours, active players. Plus a recent-transactions feed and a top-selling list.

### Creator Center
Full control of the shop catalogue:
- **+ Create Package** — vehicles, items, weapons, or tools. Set name, description, price, image, tags, and optionally mark as Trending or assign to a custom category.
- **+ Create Category** — adds a custom tab in the shop nav (e.g. "Battle Pass", "Seasonal").
- **+ Create Special Deal** — bundle 1–10 existing items at a discounted price with an expiry timer.
- **Clear All** — wipes packages, custom categories, and deals (requires confirmation).

### Player Management
Searchable table of every online player with their current balance. Two quick actions per row:
- **Give** — adds an amount to their wallet.
- **Set** — overwrites their wallet to an exact amount.

Plus a live activity log of every recent purchase and redemption on the server.

### Customize UI
Live theme editor that saves to the database:
- Accent / background / text / error / card-border colours
- Background image URL with opacity and blur sliders
- Card background opacity and border radius
- Custom currency icon (any image URL)

---

## Console commands

```
givecoins <id> <amount>     # add currency to a player
setcoins  <id> <amount>     # overwrite a player's balance
```

Both work from the server console (always allowed) and from in-game chat (only for players listed in `Config.Admins`).

---

## Discord webhooks

Filling in `ServerConfig.Webhooks` posts an embedded log message every time something notable happens.

| Event | Channel |
|---|---|
| Item purchase | `purchases` |
| Deal bundle purchase | `purchases` |
| Tebex order redemption | `redeems` |
| Admin creates / edits / deletes anything | `admin` |
| Admin gives or sets currency | `admin` |

How to create a webhook in Discord:
1. Right-click a channel → **Edit Channel**
2. **Integrations** → **Webhooks** → **New Webhook**
3. Copy the URL into the relevant slot in `sv_config.lua`

All three slots can point at the same channel if you don't want to split them.

---

## Common issues

**"Tebex API returned status 404"**
The order ID you pasted couldn't be found by Tebex. Double-check:
- the order ID is the full `tbx-xxxxxx-xxxxxx` string from the email
- your `sv_tebexSecret` convar matches the store the player bought from
- the order has finished processing (give it a minute after checkout)

**"Tebex secret not configured (sv_tebexSecret convar)"**
You haven't set the secret yet. Add `sv_tebexSecret "..."` to your `server.cfg` and restart.

**"This order has been refunded or charged back"**
Working as intended — the buyer reversed their payment. They keep nothing.

**"Slow down. Try again in a few seconds."**
Anti-spam protection. Wait a moment and try again.

**Admin tab missing from the sidebar**
Your license isn't in `Config.Admins`. Look it up from txAdmin (`tx admin lookup <name>`) or with `getplayerlist` while you're online, then paste it into the table.

**"Failed to register vehicle"**
The vehicle insert into `player_vehicles` failed. Make sure the Qbox / qb-core `player_vehicles` table exists and matches the standard schema.

---

Need help? Open a ticket in the support channel.
