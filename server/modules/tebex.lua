--[[
    nex_donatorsystem :: server/modules/tebex.lua
    NEX Development | wreckzy

    Tebex Plugin API wrapper:
      * fetchPayment(txnId, cb)  - GET /payments/<id> with X-Tebex-Secret
      * calcCoins(payment)       - convert a payment payload into coin
                                   amount using ServerConfig.CoinPackages
                                   (with CoinPerDollar as fallback).

    Secret resolution order:
      1. sv_tebexSecret  convar (set automatically by Tebex's official
         FiveM integration, or manually via `set sv_tebexSecret "..."`
         in server.cfg)
      2. ServerConfig.TebexSecret  (explicit override in sv_config.lua)
]]

local M = Nex.module('Tebex')

local function resolveSecret()
    local s = GetConvar('sv_tebexSecret', '')
    if s == nil or s == '' then
        s = (ServerConfig and ServerConfig.TebexSecret) or ''
    end
    return s
end

function M.fetchPayment(txnId, cb)
    local secret = resolveSecret()
    if not secret or secret == '' then
        cb(nil, 'Tebex secret not configured (set sv_tebexSecret convar)')
        return
    end
    PerformHttpRequest(('https://plugin.tebex.io/payments/%s'):format(txnId),
        function(status, body)
            if status ~= 200 or not body then
                cb(nil, ('Tebex API returned status %s'):format(tostring(status)))
                return
            end
            local ok, data = pcall(json.decode, body)
            if not ok or type(data) ~= 'table' then
                cb(nil, 'Invalid Tebex response')
                return
            end
            cb(data)
        end,
        'GET', '',
        {
            ['X-Tebex-Secret'] = secret,
            ['Accept']         = 'application/json',
        }
    )
end

function M.calcCoins(payment)
    local coins = 0
    local packages = (payment and payment.packages) or {}
    for _, pkg in ipairs(packages) do
        local mapped
        if ServerConfig.CoinPackages then
            mapped = ServerConfig.CoinPackages[tonumber(pkg.id) or pkg.id]
        end
        if mapped then
            coins = coins + mapped
        elseif ServerConfig.CoinPerDollar and ServerConfig.CoinPerDollar > 0 then
            local price = tonumber(pkg.price) or tonumber(payment.amount) or 0
            coins = coins + math.floor(price * ServerConfig.CoinPerDollar)
        end
    end
    return coins
end
