fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name        'nex_donatorsystem'
author      'NEX Development | wreckzy'
description 'nex_donatorsystem - Tebex-integrated coin shop / donator system for FiveM (Qbox / qb-core).'
version     '1.0.0'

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
    'client/cl_main.lua',
}

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'configs/sv_config.lua',
    'server/sv_main.lua',
}

ui_page 'html/index.html'

files {
    'html/index.html',
    'html/globals.css',
}
