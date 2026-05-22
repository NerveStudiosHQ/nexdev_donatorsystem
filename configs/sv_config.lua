--[[
    ╔══════════════════════════════════════════════════════════╗
    ║   nex_donatorsystem :: configs/sv_config.lua             ║
    ║   NEX Development | wreckzy                              ║
    ║                                                          ║
    ║   SERVER-ONLY config.  This file is never sent to        ║
    ║   players, so secrets (Tebex / Discord tokens) belong    ║
    ║   here, not in config.lua.                               ║
    ╚══════════════════════════════════════════════════════════╝
]]

ServerConfig = {}

-- ============================================================
-- Tebex Plugin API
-- ============================================================
-- Your Tebex **server secret** (NOT your store URL or webstore token).
--
-- How to get it:
--   1. Log in to https://creator.tebex.io
--   2. Game Servers  ->  pick your server
--   3. Server Keys   ->  click "Reveal" on the active key
--   4. Paste the long alphanumeric string below
--
-- Without this every redeem attempt will fail with "Tebex secret
-- not configured".  Treat it like a password — never commit a real
-- secret to a public repo.
ServerConfig.TebexSecret = ''

-- ============================================================
-- Tebex package -> currency mapping
-- ============================================================
-- Maps a Tebex package ID to how much in-shop currency the player
-- gets when they redeem that order.  Use this for *explicit* control
-- over each package's reward.
--
-- How to find a package ID:
--   1. Tebex panel  ->  Packages
--   2. Click the package you want to wire up
--   3. The ID is shown on the package page (and in the URL).
--      It's a numeric value like 6543210.
--
-- Anything you don't list here falls back to CoinPerDollar * price
-- (see below).
ServerConfig.CoinPackages = {
    -- [6543210] = 100,    -- $1   package  -> 100  currency
    -- [6543211] = 550,    -- $5   package  -> 550  currency  (bonus 10%)
    -- [6543212] = 1200,   -- $10  package  -> 1200 currency  (bonus 20%)
    -- [6543213] = 3500,   -- $25  package  -> 3500 currency  (bonus 40%)
}

-- Fallback conversion rate: how much currency is granted per 1 unit
-- of the payment's price when a package isn't listed above.  Useful
-- if you want a flat "every $1 = 100 coins" rule without listing
-- every package.
--
-- Set to 0 to require every package to be explicitly mapped (any
-- unmapped package will grant zero currency and the redeem will
-- error out cleanly).
ServerConfig.CoinPerDollar = 100

-- ============================================================
-- Discord (optional)
-- ============================================================
-- A bot token + guild id can later be used for role-gated bonus
-- packages (booster perks, etc).  Leave blank if you don't use the
-- bot integration — the resource works fine without it.
ServerConfig.DiscordBotToken = ''
ServerConfig.DiscordGuildId  = ''

-- ============================================================
-- Discord webhooks (optional but recommended)
-- ============================================================
-- Three channels:
--   purchases - logs every in-shop purchase and deal redemption
--   redeems   - logs every Tebex order redemption (real money)
--   admin     - logs admin actions: creates, edits, deletes, give/set
--
-- How to create a webhook:
--   1. In Discord, right-click a channel  ->  Edit Channel
--   2. Integrations  ->  Webhooks  ->  New Webhook
--   3. Copy the URL and paste it below
--
-- Leave a URL empty to disable that channel.  All three can point
-- at the same Discord channel if you don't want to split them.
ServerConfig.Webhooks = {
    purchases = '',
    redeems   = '',
    admin     = '',
}

-- Shown as the bot username + avatar on every embed.  Pick whatever
-- represents your server.
ServerConfig.WebhookName   = 'Donator Shop'
ServerConfig.WebhookAvatar = ''

-- Embed colour (decimal int) per channel.  Defaults:
--   purchases = 11206152  (dim red)
--   redeems   = 3066993   (emerald)
--   admin     = 15548997  (orange)
ServerConfig.WebhookColors = {
    purchases = 11206152,
    redeems   = 3066993,
    admin     = 15548997,
}
