--[[
    nex_donatorsystem :: locales/_init.lua
    NEX Development | wreckzy

    `T(key, ...)` is the shared translation helper.  It:
      1. looks up the active locale (Config.Locale, fallback en)
      2. substitutes {shop} -> Config.ShopName
      3. substitutes {currency} -> Config.CurrencyName
      4. applies any string.format args (%s, %d)

    Locale files are free to use literal text OR placeholders.  Strings
    that contain {currency} or {shop} get the brand name swapped in at
    runtime so admins can rename the shop / currency in config without
    touching translations.
]]

Locales = Locales or {}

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
