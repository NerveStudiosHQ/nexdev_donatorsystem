--[[
    nex_donatorsystem :: server/modules/coins.lua
    NEX Development | wreckzy

    Coin wallet operations.  Every coin balance lives in the
    `nex_donatorsystem` table keyed by player license.
]]

local M  = Nex.module('Coins')
local DB = Nex.DB

local function ensureRow(identifier)
    DB.update('INSERT IGNORE INTO nex_donatorsystem (identifier, coins) VALUES (?, 0)', { identifier })
end

function M.get(identifier)
    ensureRow(identifier)
    local row = DB.single('SELECT coins FROM nex_donatorsystem WHERE identifier = ?', { identifier })
    return (row and row.coins) or 0
end

function M.set(identifier, amount)
    if amount < 0 then amount = 0 end
    ensureRow(identifier)
    DB.update('UPDATE nex_donatorsystem SET coins = ? WHERE identifier = ?', { amount, identifier })
    return amount
end

function M.add(identifier, delta)
    local newBalance = M.get(identifier) + delta
    M.set(identifier, newBalance)
    return newBalance
end
