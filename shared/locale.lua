-- nexdev_donatorsystem :: shared/locale.lua
--
-- Loads the JSON locale tables and exposes the global T() translation helper
-- used across the client, server, and (via buildLocale) the NUI.

Locales = Locales or {}

-- Locale data lives in locales/<lang>.json (converted from the old .lua tables).
-- They are read once at resource start via LoadResourceFile, which works on both
-- the client and the server. The .json files are listed in fxmanifest's files{}
-- block so they are available client-side as well.
do
    local res = GetCurrentResourceName()
    local langs = { 'en', 'de', 'es', 'fr', 'it', 'nl', 'pl', 'pt' }
    for _, lang in ipairs(langs) do
        local raw = LoadResourceFile(res, ('locales/%s.json'):format(lang))
        if raw then
            local ok, data = pcall(json.decode, raw)
            if ok and type(data) == 'table' then
                Locales[lang] = data
            else
                print(('[nexdev_donatorsystem] Failed to parse locale file: %s.json'):format(lang))
            end
        else
            print(('[nexdev_donatorsystem] Missing locale file: %s.json'):format(lang))
        end
    end
end

local function brand(str)
    if type(str) ~= 'string' then return str end
    local currency = (Config and Config.CurrencyName) or 'Coins'
    local shopName = (Config and Config.ShopName) or 'Donator Shop'
    if str:find('{currency}', 1, true) then
        str = str:gsub('{currency}', currency)
    end
    if str:find('{shop}', 1, true) then
        str = str:gsub('{shop}', shopName)
    end
    return str
end

function T(key, ...)
    local lang = (Config and Config.Locale) or 'en'
    local locale = Locales[lang] or Locales['en'] or {}
    local str = locale[key]
    if not str then
        local fallback = Locales['en'] or {}
        str = fallback[key] or key
    end
    str = brand(str)
    if select('#', ...) > 0 then
        local ok, result = pcall(string.format, str, ...)
        if ok then return result end
    end
    return str
end
