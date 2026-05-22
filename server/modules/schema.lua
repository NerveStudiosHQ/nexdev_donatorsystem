--[[
    nex_donatorsystem :: server/modules/schema.lua
    NEX Development | wreckzy

    Schema bootstrap.  Owns the canonical DDL for every table this
    resource touches and applies it via `CREATE TABLE IF NOT EXISTS`
    on boot so the script is genuinely drag-and-drop.  The install/sql
    file is kept around as reference but no longer required.

    All statements are idempotent.  Re-running on an existing database
    is a no-op (or seeds rows the admin hasn't already created).
]]

local M  = Nex.module('Schema')
local DB = Nex.DB

-- ============================================================
-- Tables
-- ============================================================
local TABLES = {
    [[
        CREATE TABLE IF NOT EXISTS `nex_donatorsystem` (
            `identifier` VARCHAR(60) NOT NULL,
            `coins` INT NOT NULL DEFAULT 0,
            PRIMARY KEY (`identifier`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ]],
    [[
        CREATE TABLE IF NOT EXISTS `nex_donatorsystem_items` (
            `id` VARCHAR(50) NOT NULL,
            `name` VARCHAR(100) NOT NULL,
            `description` VARCHAR(255) DEFAULT '',
            `category` ENUM('vehicle', 'item', 'weapon', 'tool') NOT NULL DEFAULT 'item',
            `tags` TEXT DEFAULT NULL,
            `price` INT NOT NULL DEFAULT 0,
            `images` TEXT DEFAULT NULL,
            `spawn_name` VARCHAR(50) DEFAULT NULL,
            `item_name` VARCHAR(50) DEFAULT NULL,
            `item_count` INT DEFAULT 1,
            `weapon_name` VARCHAR(50) DEFAULT NULL,
            `trending` TINYINT(1) DEFAULT 0,
            `custom_category` VARCHAR(50) DEFAULT NULL,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ]],
    [[
        CREATE TABLE IF NOT EXISTS `nex_donatorsystem_categories` (
            `id` VARCHAR(50) NOT NULL,
            `name` VARCHAR(100) NOT NULL,
            `icon` VARCHAR(500) DEFAULT '',
            `type` VARCHAR(20) DEFAULT NULL,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ]],
    [[
        CREATE TABLE IF NOT EXISTS `nex_donatorsystem_purchases` (
            `id` INT AUTO_INCREMENT,
            `identifier` VARCHAR(60) NOT NULL,
            `item_id` VARCHAR(50) NOT NULL,
            `price` INT NOT NULL,
            `purchased_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `idx_identifier` (`identifier`),
            KEY `idx_purchased_at` (`purchased_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ]],
    [[
        CREATE TABLE IF NOT EXISTS `nex_donatorsystem_deals` (
            `id` VARCHAR(50) NOT NULL,
            `name` VARCHAR(100) NOT NULL,
            `description` VARCHAR(255) DEFAULT '',
            `price` INT NOT NULL DEFAULT 0,
            `image` VARCHAR(500) DEFAULT '',
            `items` TEXT DEFAULT NULL,
            `expires_at` TIMESTAMP NOT NULL,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `idx_expires_at` (`expires_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ]],
    [[
        CREATE TABLE IF NOT EXISTS `nex_donatorsystem_redeems` (
            `id` INT AUTO_INCREMENT,
            `identifier` VARCHAR(60) NOT NULL,
            `redeem_key` VARCHAR(100) NOT NULL UNIQUE,
            `coins_added` INT NOT NULL DEFAULT 0,
            `redeemed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `idx_identifier` (`identifier`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ]],
    [[
        CREATE TABLE IF NOT EXISTS `nex_donatorsystem_settings` (
            `key` VARCHAR(50) NOT NULL,
            `value` TEXT NOT NULL,
            PRIMARY KEY (`key`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ]],
}

-- ============================================================
-- Default category seeds (the four built-in shop tabs)
-- ============================================================
local CATEGORY_SEEDS = {
    {
        id   = 'vehicles', name = 'Vehicles', type = 'vehicle',
        icon = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCcgZmlsbD0nbm9uZScgc3Ryb2tlPSd3aGl0ZScgc3Ryb2tlLXdpZHRoPScyJyBzdHJva2UtbGluZWNhcD0ncm91bmQnIHN0cm9rZS1saW5lam9pbj0ncm91bmQnPjxwYXRoIGQ9J003IDExbDItNGg2bDIgNCcvPjxyZWN0IHg9JzQnIHk9JzExJyB3aWR0aD0nMTYnIGhlaWdodD0nNicgcng9JzEnLz48Y2lyY2xlIGN4PSc3LjUnIGN5PScxNycgcj0nMS41Jy8+PGNpcmNsZSBjeD0nMTYuNScgY3k9JzE3JyByPScxLjUnLz48L3N2Zz4=",
    },
    {
        id   = 'items', name = 'Items', type = 'item',
        icon = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCcgZmlsbD0nbm9uZScgc3Ryb2tlPSd3aGl0ZScgc3Ryb2tlLXdpZHRoPScyJyBzdHJva2UtbGluZWNhcD0ncm91bmQnIHN0cm9rZS1saW5lam9pbj0ncm91bmQnPjxwYXRoIGQ9J00xMiAzbDkgNC41djlMMTIgMjFsLTktNC41di05TDEyIDN6Jy8+PHBhdGggZD0nTTEyIDEybDktNC41TTEyIDEydjlNMTIgMTJMMyA3LjUnLz48L3N2Zz4=",
    },
    {
        id   = 'weapons', name = 'Weapons', type = 'weapon',
        icon = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCcgZmlsbD0nbm9uZScgc3Ryb2tlPSd3aGl0ZScgc3Ryb2tlLXdpZHRoPScyJyBzdHJva2UtbGluZWNhcD0ncm91bmQnPjxjaXJjbGUgY3g9JzEyJyBjeT0nMTInIHI9JzgnLz48cGF0aCBkPSdNMTIgMnY0TTEyIDE4djRNMiAxMmg0TTE4IDEyaDQnLz48L3N2Zz4=",
    },
    {
        id   = 'tools', name = 'Tools', type = 'tool',
        icon = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCcgZmlsbD0nbm9uZScgc3Ryb2tlPSd3aGl0ZScgc3Ryb2tlLXdpZHRoPScyJyBzdHJva2UtbGluZWNhcD0ncm91bmQnIHN0cm9rZS1saW5lam9pbj0ncm91bmQnPjxwYXRoIGQ9J00xNC43IDYuM2ExIDEgMCAwMDAgMS40bDEuNiAxLjZhMSAxIDAgMDAxLjQgMGwzLjc3LTMuNzdhNiA2IDAgMDEtNy45NCA3Ljk0bC02LjkxIDYuOTFhMi4xMiAyLjEyIDAgMDEtMy0zbDYuOTEtNi45MWE2IDYgMCAwMTcuOTQtNy45NGwtMy43NiAzLjc2eicvPjwvc3ZnPg==",
    },
}

local function run(stmt)
    local ok, err = pcall(function() DB.update(stmt) end)
    if not ok then
        print(('^1[nex_donatorsystem][schema]^7 statement failed: %s'):format(tostring(err)))
    end
    return ok
end

function M.ensureTables()
    local applied = 0
    for _, stmt in ipairs(TABLES) do
        if run(stmt) then applied = applied + 1 end
    end

    for _, cat in ipairs(CATEGORY_SEEDS) do
        local ok = pcall(function()
            DB.insert(
                'INSERT IGNORE INTO nex_donatorsystem_categories (id, name, icon, type) VALUES (?, ?, ?, ?)',
                { cat.id, cat.name, cat.icon, cat.type }
            )
        end)
        if not ok then
            print(('^1[nex_donatorsystem][schema]^7 failed to seed category %s'):format(cat.id))
        end
    end

    print(('^2[nex_donatorsystem][schema]^7 %d/%d tables verified, %d default categories seeded.')
        :format(applied, #TABLES, #CATEGORY_SEEDS))
end
