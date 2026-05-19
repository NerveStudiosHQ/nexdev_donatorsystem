--[[
    nex_donatorsystem :: server/callbacks/admin_theme.lua
    NEX Development | wreckzy

    Theme settings save/reset.  Persists only an explicit allow-list
    of keys so a hostile payload can't inject arbitrary settings
    rows.
]]

local FW    = Nex.Framework
local SEC   = Nex.Security
local CACHE = Nex.Cache
local DB    = Nex.DB
local WH    = Nex.Webhook

local function tr(k, ...) return T and T(k, ...) or k end

local ALLOWED_KEYS = {
    accentColor      = true,
    bgColor          = true,
    textColor        = true,
    errorColor       = true,
    cardBorderColor  = true,
    bgImage          = true,
    bgOpacity        = true,
    bgBlur           = true,
    cardBgOpacity    = true,
    cardBorderRadius = true,
    coinIcon         = true,
}

local function persist(map)
    DB.update('DELETE FROM nex_donatorsystem_settings')
    for k, v in pairs(map) do
        if ALLOWED_KEYS[k] then
            DB.insert('INSERT INTO nex_donatorsystem_settings (`key`, `value`) VALUES (?, ?)', {
                k, SEC.sanitizeString(tostring(v), 1024),
            })
        end
    end
end

SEC.protectedCallback('adminSaveSettings', { admin = true }, function(src, data)
    if type(data) ~= 'table' then
        return { success = false, message = tr('invalid_data') }
    end
    persist(data)
    CACHE.loadSettings()
    WH.send('admin', '🎨 Theme Updated',
        ('**%s** updated the shop theme.'):format(FW.getPlayerName(src)))
    return { success = true, message = tr('settings_saved') }
end)

SEC.protectedCallback('adminResetSettings', { admin = true }, function(src)
    DB.update('DELETE FROM nex_donatorsystem_settings')
    CACHE.loadSettings()
    WH.send('admin', '🎨 Theme Reset',
        ('**%s** reset the shop theme.'):format(FW.getPlayerName(src)))
    return { success = true, message = tr('settings_reset') }
end)
