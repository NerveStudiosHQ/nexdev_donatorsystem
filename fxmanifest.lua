fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name        'nex_donatorsystem'
author      'NEX Development | wreckzy'
description 'nex_donatorsystem - Tebex-integrated coin shop / donator system for FiveM (Qbox / qb-core).'
version     '1.2.0'

shared_scripts {
    '@ox_lib/init.lua',
    'configs/config.lua',
    'locales/_init.lua',
    'locales/en.lua',
    'locales/de.lua',
    'locales/es.lua',
    'locales/fr.lua',
    'locales/it.lua',
    'locales/nl.lua',
    'locales/pl.lua',
    'locales/pt.lua',
}

client_scripts {
    'client/init.lua',
    'client/modules/ui.lua',
    'client/modules/testdrive.lua',
    'client/modules/vehicle.lua',
    'client/modules/bridge.lua',
    'client/main.lua',
}

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'configs/sv_config.lua',
    'server/init.lua',
    'server/modules/framework.lua',
    'server/modules/security.lua',
    'server/modules/db.lua',
    'server/modules/schema.lua',
    'server/modules/cache.lua',
    'server/modules/coins.lua',
    'server/modules/tebex.lua',
    'server/modules/delivery.lua',
    'server/modules/webhook.lua',
    'server/callbacks/shop.lua',
    'server/callbacks/admin_items.lua',
    'server/callbacks/admin_deals.lua',
    'server/callbacks/admin_players.lua',
    'server/callbacks/admin_theme.lua',
    'server/main.lua',
}

ui_page 'web/build/index.html'

files {
    'web/build/index.html',
    'web/build/fonts.css',
    'web/build/assets/**',
    'web/build/fonts/**',
}
