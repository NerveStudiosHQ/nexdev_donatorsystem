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
-- The script reads the standard `sv_tebexSecret` convar that Tebex's
-- official FiveM integration sets for you, so 99% of the time you do
-- NOT need to put anything here.
--
-- Recommended setup (in your server.cfg):
--     sv_tebexSecret "your-long-server-secret"
--
-- ...where the secret comes from creator.tebex.io  ->  Game Servers
--    ->  your server  ->  Server Keys  ->  Reveal.
--
-- Leave the field below empty unless you want to override the convar
-- with an explicit value (e.g. for a staging server with a different
-- secret).  If the convar is set, this is ignored.
ServerConfig.TebexSecret = ''

-- ============================================================
-- Tebex package -> currency mapping
-- ============================================================
-- Maps a Tebex package ID to how much in-shop currency the player
-- gets when they redeem that order.  Use this for *explicit* control
-- over each package's reward.
--
-- How to find a package ID:
--   1. Sign in at https://creator.tebex.io
--   2. Left sidebar  ->  Packages
--   3. Click the package you want to wire up
--   4. The ID is the numeric value at the end of the URL:
--        https://creator.tebex.io/packages/PACKAGE_ID
--      e.g. https://creator.tebex.io/packages/6543210  ->  ID is 6543210
--   It's also shown in the Package Information section on the edit page.
--
-- Anything you don't list here falls back to CoinPerDollar * price
-- (see below).
ServerConfig.CoinPackages = {
    [7352503] = 250,    -- $1   package  -> 100  currency
    [7352504] = 500,    -- $1   package  -> 100  currency
    [7352505] = 1000,    -- $5   package  -> 550  currency  (bonus 10%)
    [7352506] = 1500,   -- $10  package  -> 1200 currency  (bonus 20%)
    [7352508] = 3000,   -- $25  package  -> 3500 currency  (bonus 40%)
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
