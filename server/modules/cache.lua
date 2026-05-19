--[[
    nex_donatorsystem :: server/modules/cache.lua
    NEX Development | wreckzy

    In-memory cache of items, categories, deals, and theme settings.
    Loaded once at boot and refreshed whenever an admin mutates DB
    state.  All read-paths (purchases, NUI fetches) hit this cache
    instead of the DB so client interactions stay snappy.
]]

local M  = Nex.module('Cache')
local DB = Nex.DB

M.items      = {}
M.categories = {}
M.deals      = {}
M.settings   = {}

local function rowToItem(row)
    return {
        id             = row.id,
        name           = row.name,
        description    = row.description or '',
        category       = row.category,
        tags           = DB.safeJsonDecode(row.tags, {}),
        price          = tonumber(row.price) or 0,
        images         = DB.safeJsonDecode(row.images, {}),
        spawnName      = row.spawn_name,
        itemName       = row.item_name,
        itemCount      = tonumber(row.item_count) or 1,
        weaponName     = row.weapon_name,
        trending       = row.trending == 1 or row.trending == true,
        customCategory = row.custom_category,
    }
end

function M.loadItems()
    local rows = DB.query('SELECT * FROM nex_donatorsystem_items ORDER BY created_at DESC')
    local list = {}
    for _, r in ipairs(rows or {}) do list[#list + 1] = rowToItem(r) end
    M.items = list
end

function M.loadCategories()
    local rows = DB.query('SELECT * FROM nex_donatorsystem_categories ORDER BY created_at ASC')
    local list = {}
    for _, r in ipairs(rows or {}) do
        list[#list + 1] = {
            id   = r.id,
            name = r.name,
            icon = r.icon or '',
            type = r.type,
        }
    end
    M.categories = list
end

function M.getItem(itemId)
    for _, it in ipairs(M.items) do
        if it.id == itemId then return it end
    end
    return nil
end

function M.expandDealItems(itemIds)
    local out = {}
    for _, id in ipairs(itemIds or {}) do
        local it = M.getItem(id)
        if it then out[#out + 1] = it end
    end
    return out
end

function M.loadDeals()
    DB.update('DELETE FROM nex_donatorsystem_deals WHERE expires_at <= NOW()')
    local rows = DB.query([[
        SELECT id, name, description, price, image, items,
               UNIX_TIMESTAMP(expires_at) AS expires_unix
        FROM nex_donatorsystem_deals
        WHERE expires_at > NOW()
        ORDER BY created_at DESC
    ]])
    local list, now = {}, os.time()
    for _, r in ipairs(rows or {}) do
        list[#list + 1] = {
            id               = r.id,
            name             = r.name,
            description      = r.description or '',
            price            = tonumber(r.price) or 0,
            image            = r.image or '',
            items            = M.expandDealItems(DB.safeJsonDecode(r.items, {})),
            remainingSeconds = math.max(0, (tonumber(r.expires_unix) or 0) - now),
        }
    end
    M.deals = list
end

function M.loadSettings()
    local rows = DB.query('SELECT `key`, `value` FROM nex_donatorsystem_settings')
    local map = {}
    for _, r in ipairs(rows or {}) do map[r.key] = r.value end
    M.settings = map
end

function M.broadcastItems()
    TriggerClientEvent('nex_donatorsystem:client:refreshItems', -1, M.items)
end

function M.broadcastCategories()
    TriggerClientEvent('nex_donatorsystem:client:refreshCategories', -1, M.categories)
end

function M.broadcastDeals()
    TriggerClientEvent('nex_donatorsystem:client:refreshDeals', -1, M.deals)
end
