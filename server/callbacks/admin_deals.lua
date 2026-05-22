--[[
    nex_donatorsystem :: server/callbacks/admin_deals.lua
    NEX Development | wreckzy

    Admin CRUD for limited-time deals.  Expiry is bounded to 7 days
    so an admin (or a hijacked admin callback) cannot create a deal
    that effectively never expires.
]]

local FW    = Nex.Framework
local SEC   = Nex.Security
local CACHE = Nex.Cache
local DB    = Nex.DB
local WH    = Nex.Webhook

local function tr(k, ...) return T and T(k, ...) or k end

local MAX_EXPIRY_SECONDS = 7 * 24 * 3600

local function slugify(name, prefix)
    name = (name or 'item'):lower():gsub('[^%w]+', '_'):gsub('^_+', ''):gsub('_+$', '')
    if name == '' then name = 'item' end
    return ('%s_%s_%d'):format(prefix or 'cs', name, math.random(1000, 9999))
end

SEC.protectedCallback('adminCreateDeal', { admin = true }, function(src, data)
    if not SEC.isNonEmptyString(data.name, 100) then
        return { success = false, message = tr('deal_name_required') }
    end
    local okExp, expSec = SEC.isPositiveInt(data.expiresIn, 1, MAX_EXPIRY_SECONDS)
    if not okExp then return { success = false, message = tr('valid_expiry_required') } end
    if not SEC.isStringArray(data.items, 10, 64) or #data.items == 0 then
        return { success = false, message = tr('deal_items_limit') }
    end
    local okPrice, priceNum = SEC.isValidPrice(data.price)
    if not okPrice then return { success = false, message = 'Invalid price' } end

    local id = slugify(data.name, 'deal')
    DB.insert([[
        INSERT INTO nex_donatorsystem_deals (id, name, description, price, image, items, expires_at)
        VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))
    ]], {
        id,
        SEC.sanitizeString(data.name, 100),
        SEC.sanitizeString(data.description or '', 255),
        priceNum,
        SEC.sanitizeString(data.image or '', 1024),
        json.encode(data.items),
        expSec,
    })

    CACHE.loadDeals()
    CACHE.broadcastDeals()
    WH.send('admin', '➕ Deal Created',
        ('**%s** created deal **%s** (%d %s).'):format(FW.getPlayerName(src), data.name, priceNum, (Config and Config.CurrencyName) or 'Coins'))
    return { success = true, message = tr('deal_created', data.name) }
end)

SEC.protectedCallback('adminDeleteDeal', { admin = true }, function(src, data)
    if not SEC.isNonEmptyString(data.dealId, 64) then
        return { success = false, message = tr('deal_id_required') }
    end
    DB.update('DELETE FROM nex_donatorsystem_deals WHERE id = ?', { data.dealId })
    CACHE.loadDeals()
    CACHE.broadcastDeals()
    WH.send('admin', '🗑️ Deal Deleted',
        ('**%s** deleted deal `%s`.'):format(FW.getPlayerName(src), data.dealId))
    return { success = true, message = tr('deal_deleted') }
end)
