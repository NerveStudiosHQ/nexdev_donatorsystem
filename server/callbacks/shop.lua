
local FW    = Nex.Framework
local SEC   = Nex.Security
local CACHE = Nex.Cache
local COINS = Nex.Coins
local TBX   = Nex.Tebex
local DEL   = Nex.Delivery
local WH    = Nex.Webhook
local DB    = Nex.DB
local AVA   = Nex.Avatar

local function tr(k, ...) return T and T(k, ...) or k end

local function notify(src, msg, ntype)
    TriggerClientEvent('nexdev_donatorsystem:client:notify', src, msg, ntype or 'inform')
end

local function logPurchase(identifier, itemId, price)
    DB.insert('INSERT INTO nexdev_donatorsystem_purchases (identifier, item_id, price) VALUES (?, ?, ?)',
        { identifier, itemId, price })
end

-- ============================================================
-- Shop data fetch
-- ============================================================
lib.callback.register('nexdev_donatorsystem:server:getShopData', function(src)
    if not SEC.checkRate(src, 'getShopData') then return {} end
    local identifier = FW.getIdentifier(src)

    -- Discord avatar comes from an HTTP proxy, so await it the same way
    -- redeemCode awaits Tebex.  Cached per discord id after the first
    -- open, so this is normally instant.
    local p = promise.new()
    AVA.get(src, function(url) p:resolve(url) end)
    local avatar = Citizen.Await(p)

    return {
        items        = CACHE.items,
        categories   = CACHE.categories,
        deals        = CACHE.deals,
        coins        = COINS.get(identifier),
        -- FiveM account name, not the framework character name.
        playerName   = GetPlayerName(src) or 'Player',
        playerAvatar = avatar or '',
        isAdmin      = SEC.isAdmin(src),
    }
end)

lib.callback.register('nexdev_donatorsystem:server:getItem', function(src, itemId)
    if not SEC.checkRate(src, 'getItem') then return nil end
    if not SEC.isString(itemId, 64) then return nil end
    return CACHE.getItem(itemId)
end)

-- ============================================================
-- Single-item purchase
-- ============================================================
SEC.protectedCallback('purchaseItem', {}, function(src, data)
    if not SEC.isString(data.itemId, 64) then
        return { success = false, message = tr('item_not_found') }
    end
    local item = CACHE.getItem(data.itemId)
    if not item then return { success = false, message = tr('item_not_found') } end

    -- Defensive: price comes from the server-side cache so a tampered
    -- NUI payload can't change it, but guard against bad DB rows too.
    if type(item.price) ~= 'number' or item.price <= 0 then
        return { success = false, message = tr('item_not_found') }
    end

    local identifier = FW.getIdentifier(src)

    -- Atomic deduct: prevents simultaneous purchases from both passing the
    -- affordability check and double-spending the wallet.
    local newBalance = COINS.tryDeduct(identifier, item.price)
    if not newBalance then
        return { success = false, message = tr('not_enough_coins') }
    end

    -- Deliver after deducting; refund automatically if delivery fails.
    local ok, err = DEL.deliver(src, item)
    if not ok then
        COINS.add(identifier, item.price)
        TriggerClientEvent('nexdev_donatorsystem:client:updateCoins', src, COINS.get(identifier))
        return { success = false, message = err or 'Delivery failed' }
    end

    logPurchase(identifier, item.id, item.price)
    TriggerClientEvent('nexdev_donatorsystem:client:updateCoins', src, newBalance)

    local shopName    = (Config and Config.ShopName)     or 'Donator Shop'
    local currencyTxt = (Config and Config.CurrencyName) or 'Coins'
    WH.send('purchases', '🛒 ' .. shopName .. ' Purchase',
        ('**%s** purchased **%s** for **%d** %s.'):format(FW.getPlayerName(src), item.name, item.price, currencyTxt), {
            { name = 'Identifier', value = identifier, inline = true },
            { name = 'Source ID',  value = tostring(src), inline = true },
            { name = 'Balance',    value = tostring(newBalance), inline = true },
        })

    return { success = true, message = tr('purchase_successful') }
end)

-- ============================================================
-- Deal bundle purchase
-- ============================================================
SEC.protectedCallback('purchaseDeal', {}, function(src, data)
    if not SEC.isString(data.dealId, 64) then
        return { success = false, message = tr('deal_not_found') }
    end
    local deal
    for _, d in ipairs(CACHE.deals) do
        if d.id == data.dealId then deal = d; break end
    end
    if not deal then return { success = false, message = tr('deal_not_found') } end
    if not deal.items or #deal.items == 0 then
        return { success = false, message = tr('deal_no_items') }
    end

    if type(deal.price) ~= 'number' or deal.price <= 0 then
        return { success = false, message = tr('deal_not_found') }
    end

    local identifier = FW.getIdentifier(src)

    -- Deduct atomically before delivering the bundle.
    local newBalance = COINS.tryDeduct(identifier, deal.price)
    if not newBalance then
        return { success = false, message = tr('not_enough_coins') }
    end

    -- Deliver every bundled item; on the first failure refund the
    -- player and abort so they aren't charged for a partial bundle.
    for _, item in ipairs(deal.items) do
        local ok, err = DEL.deliver(src, item)
        if not ok then
            COINS.add(identifier, deal.price)
            TriggerClientEvent('nexdev_donatorsystem:client:updateCoins', src, COINS.get(identifier))
            return { success = false, message = err or 'Delivery failed' }
        end
    end

    logPurchase(identifier, 'deal:' .. deal.id, deal.price)
    TriggerClientEvent('nexdev_donatorsystem:client:updateCoins', src, newBalance)

    local names = {}
    for _, i in ipairs(deal.items) do names[#names + 1] = i.name end
    local dealCurrency = (Config and Config.CurrencyName) or 'Coins'
    WH.send('purchases', '🔥 Deal Purchased',
        ('**%s** bought the **%s** deal for **%d** %s.'):format(FW.getPlayerName(src), deal.name, deal.price, dealCurrency), {
            { name = 'Items', value = table.concat(names, ', '), inline = false },
        })

    return { success = true, message = tr('deal_purchased') }
end)

-- ============================================================
-- Tebex order redemption
-- ============================================================
SEC.protectedCallback('redeemCode', {}, function(src, data)
    local redeemKey = SEC.sanitizeString(data.redeemKey, 100):gsub('^%s+', ''):gsub('%s+$', '')
    local targetId  = SEC.sanitizeString(data.targetId, 16)

    if redeemKey == '' or not redeemKey:match('^tbx%-') then
        return { success = false, message = tr('invalid_order_detailed') }
    end

    -- Cheap pre-check so we don't waste a Tebex HTTP round-trip on an
    -- obviously already-redeemed key.  The actual race-safe claim happens
    -- after the Tebex fetch via the UNIQUE constraint.
    local existing = DB.single('SELECT id FROM nexdev_donatorsystem_redeems WHERE redeem_key = ?', { redeemKey })
    if existing then return { success = false, message = tr('order_already_redeemed') } end

    local p = promise.new()
    TBX.fetchPayment(redeemKey, function(payment, err)
        p:resolve({ payment = payment, err = err })
    end)
    local res = Citizen.Await(p)
    if not res.payment then return { success = false, message = tr('invalid_order_detailed') } end

    -- Reject refunded / charged-back orders so a buyer who reverses
    -- their payment can't keep the coins.  Tebex exposes payment status
    -- under different shapes depending on account age; cover both.
    do
        local pay = res.payment
        local statusRaw = pay.status or pay.payment_status
        if type(statusRaw) == 'table' then statusRaw = statusRaw.description or statusRaw.name end
        if type(statusRaw) == 'string' then
            local s = statusRaw:lower()
            if s:find('refund') or s:find('chargeback') or s:find('reversed') or s:find('dispute') then
                return { success = false, message = 'This order has been refunded or charged back.' }
            end
        end
    end

    local coins = TBX.calcCoins(res.payment)
    if coins <= 0 then return { success = false, message = tr('invalid_order_detailed') } end

    local receiverSrc = src
    if targetId ~= '' then
        local numeric = tonumber(targetId)
        if numeric and GetPlayerName(numeric) then
            receiverSrc = numeric
        else
            return { success = false, message = tr('target_not_found') }
        end
    end

    local receiverIdentifier = FW.getIdentifier(receiverSrc)

    -- Race-safe claim: try to insert the redeems row first.  The UNIQUE
    -- constraint on redeem_key makes a duplicate insert fail atomically,
    -- so two simultaneous requests for the same key can't both pass.
    -- Only credit coins after a successful claim.
    local claimOk = pcall(function()
        DB.insert(
            'INSERT INTO nexdev_donatorsystem_redeems (identifier, redeem_key, coins_added) VALUES (?, ?, ?)',
            { receiverIdentifier, redeemKey, coins }
        )
    end)
    if not claimOk then
        return { success = false, message = tr('order_already_redeemed') }
    end

    local newBalance = COINS.add(receiverIdentifier, coins)

    TriggerClientEvent('nexdev_donatorsystem:client:updateCoins', receiverSrc, newBalance)
    if receiverSrc ~= src then
        notify(receiverSrc, tr('received_coins_gift', coins), 'success')
    end

    local redeemCurrency = (Config and Config.CurrencyName) or 'Coins'
    WH.send('redeems', '🎟️ Tebex Code Redeemed',
        ('**%s** redeemed **%d** %s.'):format(FW.getPlayerName(src), coins, redeemCurrency), {
            { name = 'Order',    value = redeemKey, inline = true },
            { name = 'Receiver', value = ('%s (%d)'):format(FW.getPlayerName(receiverSrc), receiverSrc), inline = true },
            { name = 'Balance',  value = tostring(newBalance), inline = true },
        })

    return { success = true, message = tr('successfully_redeemed', coins) }
end)
