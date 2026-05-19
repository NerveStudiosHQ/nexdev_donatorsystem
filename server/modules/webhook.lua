--[[
    nex_donatorsystem :: server/modules/webhook.lua
    NEX Development | wreckzy

    Tiny Discord webhook helper.  Channels are configured in
    ServerConfig.Webhooks.  Calling send() with a missing channel
    URL is a silent no-op so the resource keeps running even if
    webhooks are intentionally disabled.
]]

local M = Nex.module('Webhook')

function M.send(channel, title, description, fields)
    local url = ServerConfig.Webhooks and ServerConfig.Webhooks[channel]
    if not url or url == '' then return end
    local color = (ServerConfig.WebhookColors and ServerConfig.WebhookColors[channel]) or 3447003

    PerformHttpRequest(url, function() end, 'POST', json.encode({
        username   = ServerConfig.WebhookName or 'nex_donatorsystem',
        avatar_url = ServerConfig.WebhookAvatar or '',
        embeds = {{
            title       = title,
            description = description or '',
            color       = color,
            fields      = fields or {},
            timestamp   = os.date('!%Y-%m-%dT%H:%M:%SZ'),
            footer      = { text = ServerConfig.WebhookName or 'nex_donatorsystem' },
        }},
    }), { ['Content-Type'] = 'application/json' })
end
