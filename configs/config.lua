
Config = {}

-- ============================================================
-- Framework selection
-- ============================================================
-- Which framework's player / character API to use.  Leave on 'auto'
-- to let the resource detect the first supported framework that is
-- started.  Set it explicitly if you run multiple frameworks side
-- by side and want to force one, or to skip detection overhead.
--   'auto'        - default; checks qbx_core -> qb-core -> es_extended
--   'qbox'        - force qbx_core (Qbox)
--   'qbcore'      - force qb-core
--   'esx'         - force es_extended
--   'standalone'  - no framework; coins still work, player names
--                   fall back to GetPlayerName(), vehicle delivery
--                   skips the framework's owned-vehicles table
Config.Framework = 'auto'

-- ============================================================
-- Inventory selection
-- ============================================================
-- Which inventory script to push delivered items into.  Leave on
-- 'auto' to prefer ox_inventory when it's running and fall back to
-- the framework's native inventory.  Set explicitly to force one.
--   'auto'        - default; ox_inventory if started, otherwise framework
--   'ox'          - force ox_inventory exports
--   'qb'          - QBCore's native inventory (Functions.AddItem)
--   'qs'          - qs-inventory exports
--   'ps'          - ps-inventory exports
--   'framework'   - always use the framework adapter (xPlayer.add*, etc)
Config.Inventory = 'auto'

-- ============================================================
-- Notification script
-- ============================================================
-- Which notify implementation the client UI should call.  Server
-- side uses chat:addMessage regardless.
--   'auto'    - default; ox_lib if loaded, otherwise GTA native popups
--   'oxlib'   - force lib.notify (will silently no-op if ox_lib absent)
--   'qbcore'  - QBCore.Functions.Notify
--   'esx'     - ESX:ShowNotification
--   'okok'    - okokNotify
--   'native'  - always use GTA's built-in notification widget
Config.NotifyScript = 'oxlib'

-- ============================================================
-- Locale
-- ============================================================
-- Active locale for every visible label and notification.  Falls
-- back to English if a string isn't translated.
--   Supported: 'en' 'de' 'es' 'fr' 'it' 'nl' 'pl' 'pt'
Config.Locale = 'en'

-- When true, the server prints extra diagnostic info to the console
-- (cache load counts, Tebex API failures, etc).  Turn off in prod
-- if you find the chatter annoying.
Config.Debug = true

-- ============================================================
-- Branding
-- ============================================================
-- Display name of the shop.  Surfaces in the sidebar header, page
-- titles, webhook embeds, and anywhere a locale string contains
-- the {shop} placeholder.
--   Examples: 'Donator Shop', 'Premium Store', 'VIP Shop'
Config.ShopName = 'Donator Shop'

-- Display name of the in-shop currency.  Replaces the literal word
-- "Coins" everywhere the UI mentions currency and substitutes the
-- {currency} placeholder in locale strings.
--   Examples: 'Coins', 'Credits', 'Donator Points', 'Gems', 'Tokens'
Config.CurrencyName = 'Coins'

-- ============================================================
-- Theme / accent color
-- ============================================================
-- The entire UI is a monochrome design (black + ONE accent) driven by a
-- single color. Set the accent here and every surface re-themes: primary
-- buttons, active tabs, glass tints, borders, glows, the coin pill, focus
-- rings, scrollbars, checkboxes, sliders — everything follows it. On-accent
-- text (e.g. text on a primary button) automatically flips between black and
-- white based on the accent's brightness, so any color stays readable.
--
-- Accepts a hex string ('#RRGGBB' or '#RGB').
--   '#ffffff'  - clean white (default, premium monochrome)
--   '#facc15'  - gold        (great for a coin / donator shop)
--   '#8b5cf6'  - violet      (modern, gamer-premium)
--   '#22d3ee'  - cyan        (electric / techy)
--   '#f43f5e'  - rose        '#10b981' - emerald   '#3b82f6' - blue
Config.Theme = {
    AccentColor = '#ffffff',
}

-- ============================================================
-- Open command + keybind
-- ============================================================
-- Chat command that opens the shop.  Players type /donatorshop
-- (or whatever you change it to) to open the NUI.
Config.Command = 'donatorshop'

-- Default keyboard shortcut.  Each player can rebind it through
-- FiveM's Settings -> Key Bindings -> FiveM menu.
Config.Key = 'F9'

-- Label that appears in the FiveM keybind list for the player.
Config.KeyDescription = 'Open Donator Shop'

-- ============================================================
-- Test drive (vehicles)
-- ============================================================
-- How long (in seconds) a player can drive a vehicle before the
-- test-drive spawn is removed.
Config.TestDriveDuration = 120

-- How far in front of the player a purchased vehicle spawns when
-- delivered (in metres).
Config.TestDriveSpawnDistance = 5.0

-- World coordinates where the test-drive vehicle is spawned.
-- vector4(x, y, z, heading).  Change this to a dealership or open
-- area on your map.  Players are automatically teleported back to
-- where they were standing when the test drive ends.
Config.TestDriveLocation = vector4(-1247.577, -3385.998, 13.932, 328.934)

-- Where the on-screen test-drive timer HUD anchors.  One of:
--   'top'          (default, top centre)
--   'top-left'
--   'top-right'
--   'bottom'       (bottom centre)
--   'bottom-left'
--   'bottom-right'
Config.TestDriveHUDPosition = 'top'

-- Base routing-bucket ID for test drives.  Each player is moved into
-- (base + serverId) for the duration of their drive, then returned to
-- bucket 0 when it ends.  This isolates them from traffic, other
-- players, and other test drivers so nobody collides or interferes.
-- Bump this if another resource on your server already uses 2000-3024.
Config.TestDriveBucketBase = 2000

-- ============================================================
-- Vehicle keys
-- ============================================================
-- When true, every purchased / test-drive vehicle is automatically
-- registered with whatever keys script the server is running.
-- Set to false if you use a different ownership system and want to
-- handle key issuance yourself.
Config.GiveVehicleKeys = true

-- Which keys script to call.  Leave on 'auto' to let the resource
-- detect every supported script that is started and fire all of them
-- (safe - none of them error on a no-op give).  Set to a specific
-- value to force a single integration and skip the others (useful
-- when you have multiple keys scripts installed for some reason, or
-- when you've replaced the export name in a fork).
--   'auto'      - default; auto-detect everything that's running
--   'qbx'       - qbx_vehiclekeys (official Qbox; server GiveKeys export)
--   'qb'        - qb-vehiclekeys (default QBCore)
--   'wasabi'    - wasabi_carlock
--   'mrnewb'    - MrNewbVehicleKeys (GiveKeysByPlate)
--   'qs'        - qs-vehiclekeys (GiveKeys client export)
--   'renewed'   - Renewed-Vehiclekeys
--   'mk'        - mk_vehiclekeys
--   't1ger'     - t1ger_keys (owned keys on purchase, temp keys on test drive)
--   'mono'      - mono_carkeys
--   'jaksam'    - vehicles_keys (server giveVehicleKeysToPlayerId export;
--                 'owned' on purchase, 'temporary' on test drive)
--   'frealcar'  - F_RealCarKeysSystem
--   'cd'        - cd_garage built-in key system
--   'none'      - skip every keys script (do it yourself)
--
-- Test drives hand out TEMPORARY keys where the script distinguishes and
-- revoke them when the drive ends.  Purchases grant owned/permanent keys;
-- the vehicle row is already in the DB by the time keys are issued, so
-- DB-backed key scripts (t1ger, jaksam, F_Real) work out of the box.
Config.VehicleKeysScript = 'auto'

-- Garage name written into the vehicle row's routing columns
-- (`parking` / `garage` / `last_garage`) when your garage script has
-- them.  Must be a garage that exists in that script's config.
-- ZSX_Garages ignores this (a fresh car is 'garage_not_defined' and
-- shows in whatever garage the player opens first) and cd_garage routes
-- by its own garage_id column default instead.
Config.VehicleGarage = 'pillboxgarage'

-- ============================================================
-- Admin access
-- ============================================================
-- License identifiers (FiveM 'license:' format) that get the Admin
-- tab inside the shop and can run the /givecoins + /setcoins
-- commands.  Get a player's license by typing in the server console:
--   tx admin lookup <player name>
-- ...or by running getplayerlist while they're online.
Config.Admins = {
    'license:00b20024bf205fcf575f56d61c1a2999c12821af',
    -- 'license:abcdef0123456789...',
}

-- ============================================================
-- Daily reset
-- ============================================================
-- Hour of the day (server time, 0-23) at which every active deal is
-- wiped.  Default 0 = midnight.  Set this so it matches when you
-- typically rotate promotions.
Config.DealResetHour = 0

-- ============================================================
-- Branding image
-- ============================================================
-- Optional logo URL shown in the sidebar header.  Leave empty to
-- fall back to the bundled default banner.  Use any direct image
-- URL (PNG / JPG / SVG).
Config.Logo = ''

-- ============================================================
-- Currency icon
-- ============================================================
-- Image used everywhere the UI shows a currency amount (sidebar,
-- item cards, deal banner, payment modal, admin panel, etc).
-- Leave empty for the default gold-coin SVG.  Any direct image URL
-- works (PNG / SVG / JPG); for crispness use a square 64x64+ image.
--   Examples: 'https://i.imgur.com/yourcoin.png'
--             'https://r2.fivemanage.com/.../chip.svg'
Config.CurrencyIcon = ''

-- ============================================================
-- Item image source
-- ============================================================
-- Where item / tool / weapon images come from when the admin
-- hasn't pasted an explicit image URL.  Default points at the
-- ox_inventory image folder via the cross-resource nui:// scheme.
--   ox_inventory:  'nui://ox_inventory/web/images/'
--   qb-inventory:  'nui://qb-inventory/html/images/'
--   ps-inventory:  'nui://ps-inventory/html/images/'
--   qs-inventory:  'nui://qs-inventory/html/images/'
-- The file extension is detected automatically: the UI tries
-- <item>.png first and falls back to <item>.webp, so both image
-- pack conventions work without any configuration.
-- Vehicles auto-fall-back to https://docs.fivem.net/vehicles/<spawn>.webp
-- so you only need to enter a manual URL for non-stock or custom models.
Config.ItemImagePath = 'nui://ox_inventory/web/images/'

-- ============================================================
-- Trending banner background
-- ============================================================
-- Background image for the "Trending Items" banner at the top of
-- the shop (shown when items are marked trending and no deal is
-- active).  Rendered dimmed behind a dark gradient so the cards
-- and text stay readable.  Leave empty ('') for the plain dark
-- card background.
Config.TrendingBackground = 'https://r2.fivemanage.com/R7IAid9kRm2Lfcw4iVs2o/pic1.jpg'

-- ============================================================
-- Tebex storefront link
-- ============================================================
-- The URL of your Tebex store where players go to buy currency
-- packages.  When set, the UI shows a "Open Store" button on the
-- Tutorial and Redeem pages — clicking it copies the URL to the
-- player's clipboard so they can paste it in their browser
-- (FiveM's in-game UI can't open external browsers directly).
--
-- Point this at the deep link to your currency category if you
-- have one, e.g. 'https://store.example.com/category/coins'.
-- Leave empty to hide the button entirely.
Config.StoreURL = 'https://nexdev.store'
