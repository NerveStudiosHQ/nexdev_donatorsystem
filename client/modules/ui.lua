
local M = Nex.module('UI')

M.isOpen = false

-- Notify backends keyed by Config.NotifyScript.  Each returns true if
-- it actually delivered the notification so 'auto' can fall through
-- to the next option.
local function notifyOx(msg, ntype)
    if not (lib and lib.notify) then return false end
    lib.notify({ description = msg, type = ntype or 'inform' })
    return true
end

local function notifyQB(msg, ntype)
    if GetResourceState('qb-core') ~= 'started' then return false end
    local ok = pcall(function()
        local QBCore = exports['qb-core']:GetCoreObject()
        QBCore.Functions.Notify(msg, ntype or 'primary')
    end)
    return ok
end

local function notifyESX(msg, ntype)
    if GetResourceState('es_extended') ~= 'started' then return false end
    local ok = pcall(function()
        -- modern ESX
        TriggerEvent('esx:showNotification', msg, ntype or 'info')
    end)
    return ok
end

local function notifyOkok(msg, ntype)
    if GetResourceState('okokNotify') ~= 'started' then return false end
    local map = { success = 'success', error = 'error', warning = 'warning', inform = 'info' }
    local ok = pcall(function()
        exports['okokNotify']:Alert('Donator Shop', msg, 4500, map[ntype or 'inform'] or 'info')
    end)
    return ok
end

local function notifyNative(msg)
    SetNotificationTextEntry('STRING')
    AddTextComponentString(tostring(msg))
    DrawNotification(false, true)
    return true
end

function M.notify(msg, ntype)
    if not msg or msg == '' then return end
    local choice = (Config and Config.NotifyScript) or 'auto'

    if choice == 'oxlib'  then if notifyOx(msg, ntype)     then return end end
    if choice == 'qbcore' then if notifyQB(msg, ntype)     then return end end
    if choice == 'esx'    then if notifyESX(msg, ntype)    then return end end
    if choice == 'okok'   then if notifyOkok(msg, ntype)   then return end end
    if choice == 'native' then notifyNative(msg); return end

    -- 'auto' (or any unknown value): ox_lib first, then native fallback.
    if notifyOx(msg, ntype) then return end
    notifyNative(msg)
end

function M.buildLocale()
    local lang   = (Config and Config.Locale) or 'en'
    local locale = (Locales and (Locales[lang] or Locales['en'])) or {}
    local out = {}
    for k, v in pairs(locale) do out[k] = v end
    return out
end

function M.setFocus(focus)
    SetNuiFocus(focus, focus)
    SetNuiFocusKeepInput(false)
end

function M.close()
    if not M.isOpen then return end
    M.isOpen = false
    M.setFocus(false)
    SendNUIMessage({ action = 'close' })
end

function M.open()
    if M.isOpen then return end
    M.isOpen = true
    lib.callback('nexdev_donatorsystem:server:getShopData', false, function(data)
        if not data then
            M.isOpen = false
            return
        end
        M.setFocus(true)
        SendNUIMessage({
            action        = 'open',
            items         = data.items or {},
            categories    = data.categories or {},
            deals         = data.deals or {},
            coins         = data.coins or 0,
            playerName    = data.playerName or 'Player',
            playerAvatar  = data.playerAvatar or '',
            isAdmin       = data.isAdmin and true or false,
            dealResetHour = Config and Config.DealResetHour or 0,
            locale        = M.buildLocale(),
            logo          = Config and Config.Logo or '',
            shopName      = (Config and Config.ShopName)     or 'Donator Shop',
            currencyName  = (Config and Config.CurrencyName) or 'Coins',
            currencyIcon  = (Config and Config.CurrencyIcon)  or '',
            itemImagePath = (Config and Config.ItemImagePath) or 'nui://ox_inventory/web/images/',
            trendingBackground = (Config and Config.TrendingBackground) or '',
            storeUrl      = (Config and Config.StoreURL)      or '',
            accentColor   = (Config and Config.Theme and Config.Theme.AccentColor) or '#ffffff',
        })
    end)
end
