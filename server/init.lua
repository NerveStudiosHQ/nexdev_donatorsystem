
Nex = Nex or {}
Nex.Resource = GetCurrentResourceName()

function Nex.module(name)
    Nex[name] = Nex[name] or {}
    return Nex[name]
end

