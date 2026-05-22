--[[
    nex_donatorsystem :: server/callbacks/admin_items.lua
    NEX Development | wreckzy

    Admin CRUD for items and categories, plus the global "clear all"
    operation.  Every callback is gated via Security.protectedCallback
    with admin = true so unauthorised players accumulate strikes and
    eventually get dropped.
]]

local FW    = Nex.Framework
local SEC   = Nex.Security
local CACHE = Nex.Cache
local DB    = Nex.DB
local WH    = Nex.Webhook

local function tr(k, ...) return T and T(k, ...) or k end

local function slugify(name, prefix)
    name = (name or 'item'):lower():gsub('[^%w]+', '_'):gsub('^_+', ''):gsub('_+$', '')
    if name == '' then name = 'item' end
    return ('%s_%s_%d'):format(prefix or 'cs', name, math.random(1000, 9999))
end

local function sanitizeTags(tags)
    if type(tags) ~= 'table' then return {} end
    local out = {}
    for _, t in ipairs(tags) do
        if type(t) == 'string' and t ~= '' and #t <= 40 then
            out[#out + 1] = SEC.sanitizeString(t, 40)
        end
    end
    return out
end

local function sanitizeImages(images)
    if type(images) ~= 'table' then return {} end
    local out = {}
    for _, u in ipairs(images) do
        if type(u) == 'string' and u ~= '' and #u <= 1024 then
            out[#out + 1] = SEC.sanitizeString(u, 1024)
        end
    end
    return out
end

local VALID_CATEGORIES = { vehicle = true, item = true, weapon = true, tool = true }

local function validateItemPayload(data)
    if type(data) ~= 'table' then return false, 'invalid_data' end
    if not SEC.isNonEmptyString(data.name, 100) then return false, 'item_name_required' end
    if not VALID_CATEGORIES[data.category or 'item'] then return false, 'Invalid category' end
    local ok, priceNum = SEC.isValidPrice(data.price)
    if not ok then return false, 'Invalid price' end
    return true, priceNum
end

-- ============================================================
-- Items
-- ============================================================
SEC.protectedCallback('adminCreateItem', { admin = true }, function(src, data)
    local ok, priceOrErr = validateItemPayload(data)
    if not ok then return { success = false, message = tr(priceOrErr) } end
    local priceNum = priceOrErr

    local category = data.category or 'item'
    local id = slugify(data.name, category:sub(1, 3))

    DB.insert([[
        INSERT INTO nex_donatorsystem_items
            (id, name, description, category, tags, price, images, spawn_name, item_name, item_count, weapon_name, trending, custom_category)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ]], {
        id,
        SEC.sanitizeString(data.name, 100),
        SEC.sanitizeString(data.description or '', 255),
        category,
        json.encode(sanitizeTags(data.tags)),
        priceNum,
        json.encode(sanitizeImages(data.images)),
        SEC.isNonEmptyString(data.spawnName, 50) and data.spawnName or nil,
        SEC.isNonEmptyString(data.itemName,  50) and data.itemName  or nil,
        (select(2, SEC.isPositiveInt(data.itemCount, 1, 9999))) or 1,
        SEC.isNonEmptyString(data.weaponName, 50) and data.weaponName or nil,
        data.trending and 1 or 0,
        (SEC.isNonEmptyString(data.customCategory, 50) and data.customCategory ~= 'none') and data.customCategory or nil,
    })

    CACHE.loadItems()
    CACHE.broadcastItems()
    WH.send('admin', '➕ Item Created',
        ('**%s** created package **%s** (%d %s).'):format(FW.getPlayerName(src), data.name, priceNum, (Config and Config.CurrencyName) or 'Coins'))
    return { success = true, message = tr('item_created', data.name) }
end)

SEC.protectedCallback('adminEditItem', { admin = true }, function(src, data)
    if not SEC.isNonEmptyString(data.id, 64) then
        return { success = false, message = tr('item_id_required') }
    end
    local ok, priceOrErr = validateItemPayload(data)
    if not ok then return { success = false, message = tr(priceOrErr) } end
    local priceNum = priceOrErr

    DB.update([[
        UPDATE nex_donatorsystem_items SET
            name = ?, description = ?, category = ?, tags = ?, price = ?, images = ?,
            spawn_name = ?, item_name = ?, item_count = ?, weapon_name = ?, trending = ?, custom_category = ?
        WHERE id = ?
    ]], {
        SEC.sanitizeString(data.name, 100),
        SEC.sanitizeString(data.description or '', 255),
        data.category or 'item',
        json.encode(sanitizeTags(data.tags)),
        priceNum,
        json.encode(sanitizeImages(data.images)),
        SEC.isNonEmptyString(data.spawnName, 50) and data.spawnName or nil,
        SEC.isNonEmptyString(data.itemName,  50) and data.itemName  or nil,
        (select(2, SEC.isPositiveInt(data.itemCount, 1, 9999))) or 1,
        SEC.isNonEmptyString(data.weaponName, 50) and data.weaponName or nil,
        data.trending and 1 or 0,
        (SEC.isNonEmptyString(data.customCategory, 50) and data.customCategory ~= 'none') and data.customCategory or nil,
        data.id,
    })

    CACHE.loadItems()
    CACHE.broadcastItems()
    WH.send('admin', '✏️ Item Edited',
        ('**%s** updated package **%s**.'):format(FW.getPlayerName(src), data.name or data.id))
    return { success = true, message = tr('item_updated', data.name or data.id) }
end)

SEC.protectedCallback('adminDeleteItem', { admin = true }, function(src, data)
    if not SEC.isNonEmptyString(data.itemId, 64) then
        return { success = false, message = tr('item_id_required') }
    end
    DB.update('DELETE FROM nex_donatorsystem_items WHERE id = ?', { data.itemId })
    CACHE.loadItems()
    CACHE.broadcastItems()
    WH.send('admin', '🗑️ Item Deleted',
        ('**%s** deleted package `%s`.'):format(FW.getPlayerName(src), data.itemId))
    return { success = true, message = tr('item_deleted') }
end)

-- ============================================================
-- Categories
-- ============================================================
SEC.protectedCallback('adminCreateCategory', { admin = true }, function(src, data)
    if not SEC.isNonEmptyString(data.name, 100) then
        return { success = false, message = tr('category_name_required') }
    end

    local existing = DB.single(
        'SELECT id FROM nex_donatorsystem_categories WHERE LOWER(name) = LOWER(?) AND type IS NULL',
        { data.name }
    )
    if existing then return { success = false, message = tr('category_exists') } end

    local id = slugify(data.name, 'cat')
    DB.insert('INSERT INTO nex_donatorsystem_categories (id, name, icon, type) VALUES (?, ?, ?, NULL)', {
        id, SEC.sanitizeString(data.name, 100), SEC.sanitizeString(data.icon or '', 1024),
    })
    CACHE.loadCategories()
    CACHE.broadcastCategories()
    WH.send('admin', '➕ Category Created',
        ('**%s** created category **%s**.'):format(FW.getPlayerName(src), data.name))
    return { success = true, message = tr('category_created', data.name) }
end)

SEC.protectedCallback('adminEditCategory', { admin = true }, function(src, data)
    if not SEC.isNonEmptyString(data.id, 64) then
        return { success = false, message = tr('category_id_required') }
    end
    local existing = DB.single('SELECT id FROM nex_donatorsystem_categories WHERE id = ?', { data.id })
    if not existing then return { success = false, message = tr('category_not_found') } end

    DB.update('UPDATE nex_donatorsystem_categories SET name = ?, icon = ? WHERE id = ?', {
        SEC.sanitizeString(data.name, 100),
        SEC.sanitizeString(data.icon or '', 1024),
        data.id,
    })
    CACHE.loadCategories()
    CACHE.broadcastCategories()
    WH.send('admin', '✏️ Category Edited',
        ('**%s** edited category **%s**.'):format(FW.getPlayerName(src), data.name or data.id))
    return { success = true, message = tr('category_updated', data.name or data.id) }
end)

SEC.protectedCallback('adminDeleteCategory', { admin = true }, function(src, data)
    if not SEC.isNonEmptyString(data.categoryId, 64) then
        return { success = false, message = tr('category_id_required') }
    end
    DB.update('DELETE FROM nex_donatorsystem_categories WHERE id = ? AND type IS NULL', { data.categoryId })
    DB.update('UPDATE nex_donatorsystem_items SET custom_category = NULL WHERE custom_category = ?', { data.categoryId })
    CACHE.loadCategories()
    CACHE.loadItems()
    CACHE.broadcastCategories()
    CACHE.broadcastItems()
    WH.send('admin', '🗑️ Category Deleted',
        ('**%s** deleted category `%s`.'):format(FW.getPlayerName(src), data.categoryId))
    return { success = true, message = tr('category_deleted') }
end)

-- ============================================================
-- Clear-all
-- ============================================================
SEC.protectedCallback('adminClearAll', { admin = true }, function(src)
    DB.update('DELETE FROM nex_donatorsystem_items')
    DB.update('DELETE FROM nex_donatorsystem_categories WHERE type IS NULL')
    DB.update('DELETE FROM nex_donatorsystem_deals')
    CACHE.loadItems(); CACHE.loadCategories(); CACHE.loadDeals()
    CACHE.broadcastItems(); CACHE.broadcastCategories(); CACHE.broadcastDeals()
    WH.send('admin', '⚠️ Shop Reset',
        ('**%s** cleared all packages, categories, and deals.'):format(FW.getPlayerName(src)))
    return { success = true, message = tr('all_cleared') }
end)
