--[[
    nex_donatorsystem :: server/modules/db.lua
    NEX Development | wreckzy

    Thin oxmysql wrappers.  Centralising DB calls makes it easy to
    audit that every query uses parameter binding (never string
    concatenation with user input).
]]

local M = Nex.module('DB')

function M.query(sql, params)  return MySQL.query.await(sql,  params or {}) end
function M.single(sql, params) return MySQL.single.await(sql, params or {}) end
function M.scalar(sql, params) return MySQL.scalar.await(sql, params or {}) end
function M.update(sql, params) return MySQL.update.await(sql, params or {}) end
function M.insert(sql, params) return MySQL.insert.await(sql, params or {}) end

function M.safeJsonDecode(str, fallback)
    if type(str) ~= 'string' or str == '' then return fallback end
    local ok, dec = pcall(json.decode, str)
    if ok and dec ~= nil then return dec end
    return fallback
end
