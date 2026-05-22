--[[
    ╔══════════════════════════════════════════════════════════╗
    ║   nex_donatorsystem :: configs/config.lua (shared)       ║
    ║   NEX Development | wreckzy                              ║
    ╚══════════════════════════════════════════════════════════╝
]]

Config = {}
Config.Locale = 'en' -- Supported: 'en', 'de', 'es', 'fr', 'it', 'nl', 'pl', 'pt'
Config.Debug = true

-- ============================================================
-- Branding
-- ============================================================
-- Display name of the shop.  Surfaces in the sidebar header, page
-- titles, webhook embeds, and anywhere a locale string contains the
-- {shop} placeholder.
Config.ShopName = 'Donator Shop'

-- Display name of the in-shop currency.  Defaults to "Coins" but
-- call it whatever you like ("Credits", "Donator Points", "Gems"...).
-- Surfaces anywhere a locale string contains the {currency} placeholder
-- and on every currency label across the UI.
Config.CurrencyName = 'Coins'

Config.Command = 'donatorshop'
Config.Key = 'F5'
Config.KeyDescription = 'Open Donator Shop'

Config.TestDriveDuration = 10
Config.TestDriveSpawnDistance = 5.0
Config.TestDriveLocation = vector4(-1639.68, -2647.89, 13.82, 330.0)

Config.Admins = {
    'license:00b20024bf205fcf575f56d61c1a2999c12821af',
}

Config.DealResetHour = 0
Config.Logo = ''
