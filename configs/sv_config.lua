--[[
    ╔══════════════════════════════════════════════════════════╗
    ║   nex_donatorsystem :: configs/sv_config.lua             ║
    ║   NEX Development | wreckzy                              ║
    ╚══════════════════════════════════════════════════════════╝
]]

ServerConfig = {}

-- ============================================================
-- Tebex
-- ============================================================
-- Your Tebex server secret (Server keys -> Server keys -> "Reveal").
ServerConfig.TebexSecret = 'ff57f6bd0ccf25a8cecb0ae9bfccb4417d80fec7'

-- Map each Tebex package ID to a coin amount.  Find the package ID in the
-- Tebex admin (Packages -> click a package -> the ID in the URL/section).
-- Anything not listed here falls back to CoinPerDollar * package_price.
ServerConfig.CoinPackages = {
    -- [123456] = 100,    -- example: package id 123456 grants 100 coins
    -- [123457] = 500,
    -- [123458] = 1200,
}

-- Fallback: coins granted per 1 unit of the transaction currency when a
-- package isn't mapped above.  Set to 0 to require explicit mapping.
ServerConfig.CoinPerDollar = 100

-- ============================================================
-- Discord
-- ============================================================
ServerConfig.DiscordBotToken = 'MTQ3ODA3MzkwNTMzMDY1NTM2Mw.GYrYPo.1St5zEWQ_kaBK1ps3_N9X-v3UF255QGWAvSek8'
ServerConfig.DiscordGuildId  = '1467607601196830885'

ServerConfig.Webhooks = {
    purchases = 'https://discord.com/api/webhooks/1481021450998775930/ZB7dUlTNkBr2Z0HKqYXfxXCLpvVeKBueynXFYSJ4N5eJta40waR5keSM0xkdNtxf4fdB',
    redeems   = 'https://discord.com/api/webhooks/1481021450998775930/ZB7dUlTNkBr2Z0HKqYXfxXCLpvVeKBueynXFYSJ4N5eJta40waR5keSM0xkdNtxf4fdB',
    admin     = 'https://discord.com/api/webhooks/1481021450998775930/ZB7dUlTNkBr2Z0HKqYXfxXCLpvVeKBueynXFYSJ4N5eJta40waR5keSM0xkdNtxf4fdB',
}

ServerConfig.WebhookName   = 'C2C SHOP'
ServerConfig.WebhookAvatar = 'https://r2.fivemanage.com/Zfk5jea5asgrPrcpdcxJR/logo.png'

ServerConfig.WebhookColors = {
    purchases = 11206152,
    redeems   = 3066993,
    admin     = 15548997,
}
