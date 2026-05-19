--[[
    ╔══════════════════════════════════════════════════════════╗
    ║   nex_donatorsystem :: client/init.lua                   ║
    ║   NEX Development | wreckzy                              ║
    ║                                                          ║
    ║   Bootstraps the shared `Nex` namespace on the client    ║
    ║   side.  Every client module attaches itself here.       ║
    ╚══════════════════════════════════════════════════════════╝
]]

Nex = Nex or {}

function Nex.module(name)
    Nex[name] = Nex[name] or {}
    return Nex[name]
end
