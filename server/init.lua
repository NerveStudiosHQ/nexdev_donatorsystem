--[[
    ╔══════════════════════════════════════════════════════════╗
    ║   nex_donatorsystem :: server/init.lua                   ║
    ║   NEX Development | wreckzy                              ║
    ║                                                          ║
    ║   Bootstraps the shared `Nex` namespace.  Every server   ║
    ║   module attaches itself to this table so other modules  ║
    ║   can depend on it by name without using globals.        ║
    ╚══════════════════════════════════════════════════════════╝
]]

Nex = Nex or {}
Nex.Resource = GetCurrentResourceName()

function Nex.module(name)
    Nex[name] = Nex[name] or {}
    return Nex[name]
end

print('^2[nex_donatorsystem]^7 boot :: NEX Development | wreckzy')
