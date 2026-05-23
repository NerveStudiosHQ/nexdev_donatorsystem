--[[
    nex_donatorsystem :: client/modules/ui.lua
    NEX Development | wreckzy

    NUI shell.  Owns focus state, the open/close transitions, the
    `notify` helper, and the locale table that gets passed to the
    web view.
]]

local M = Nex.module('UI')

M.isOpen = false

function M.notify(msg, ntype)
    if not msg or msg == '' then return end
    if lib and lib.notify then
        lib.notify({ description = msg, type = ntype or 'inform' })
    else
        SetNotificationTextEntry('STRING')
        AddTextComponentString(tostring(msg))
        DrawNotification(false, true)
    end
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
    lib.callback('nex_donatorsystem:server:getShopData', false, function(data)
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
            currencyIcon  = (Config and Config.CurrencyIcon) or '',
            storeUrl      = (Config and Config.StoreURL)     or '',
        })
    end)
end
