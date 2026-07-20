-- ============================================================
--   nexdev_donatorsystem :: demo_data.sql
--   Optional seed for testing.  Run AFTER the resource has started
--   at least once (the schema module creates the tables first).
--
--   Adds:
--     * 1 custom category ("Premium")
--     * 18 items spanning vehicles / items / weapons / tools
--       (4 of them marked Trending)
--     * 1 active deal bundling 3 items, expires in 24 hours
--
--   Re-runnable — every statement uses INSERT IGNORE.  Delete
--   later via: DELETE FROM nexdev_donatorsystem_items WHERE id LIKE 'demo_%';
-- ============================================================

-- ----- Custom category --------------------------------------
INSERT IGNORE INTO `nexdev_donatorsystem_categories` (`id`, `name`, `icon`, `type`) VALUES
('premium', 'Premium', '', NULL);

-- ----- Vehicles ---------------------------------------------
INSERT IGNORE INTO `nexdev_donatorsystem_items`
    (`id`, `name`, `description`, `category`, `tags`, `price`, `images`, `spawn_name`, `trending`, `custom_category`) VALUES
('demo_veh_adder',    'Truffade Adder',        'A Bugatti-inspired hypercar. Top tier speed and acceleration.', 'vehicle', '["supercar","fast","luxury"]',      5000, '[]', 'adder',     1, 'premium'),
('demo_veh_zentorno', 'Pegassi Zentorno',      'Italian engineering — a Lamborghini-inspired beast.',           'vehicle', '["supercar","racing","fast"]',     4500, '[]', 'zentorno',  0, NULL),
('demo_veh_t20',      'Progen T20',            'McLaren P1 vibes. Lightweight, powerful, gorgeous.',            'vehicle', '["supercar","racing","premium"]',  5500, '[]', 't20',       1, 'premium'),
('demo_veh_entityxf', 'Overflod Entity XF',    'Koenigsegg-inspired hypercar. One of the fastest in the game.', 'vehicle', '["supercar","fast","premium"]',    4800, '[]', 'entityxf',  0, NULL),
('demo_veh_elegy2',   'Annis Elegy RH8',       'Nissan GT-R-inspired sports car. JDM royalty.',                 'vehicle', '["sports","jdm","racing"]',        1500, '[]', 'elegy2',    0, NULL),
('demo_veh_sultan2',  'Karin Sultan RS',       'Rally-inspired tuner sedan. Punches above its weight.',         'vehicle', '["sports","tuner","jdm"]',         2000, '[]', 'sultanrs',  0, NULL),
('demo_veh_police',   'Police Cruiser',        'For roleplay / event use only.',                                'vehicle', '["utility","police","fun"]',        500, '[]', 'police',    0, NULL);

-- ----- Items (consumables / materials) ----------------------
INSERT IGNORE INTO `nexdev_donatorsystem_items`
    (`id`, `name`, `description`, `category`, `tags`, `price`, `images`, `item_name`, `item_count`, `trending`) VALUES
('demo_item_medkit',   'First Aid Kit',     'Heals you back to full health.',           'item', '["essential","health","medical"]',   300, '[]', 'medkit',     5,  0),
('demo_item_bandage',  'Bandage Pack',      'A bulk pack of 10 bandages.',              'item', '["essential","health","medical"]',   200, '[]', 'bandage',    10, 0),
('demo_item_water',    'Bottled Water',     'Stay hydrated. 10-pack.',                  'item', '["food","drink","bulk"]',            150, '[]', 'water',      10, 0),
('demo_item_bread',    'Bread Loaf',        'Stack of 10 loaves. Keeps you full.',      'item', '["food","bulk"]',                    180, '[]', 'bread',      10, 0),
('demo_item_phone',    'Cellular Phone',    'Modern smartphone. Stay connected.',       'item', '["tech","utility"]',                 1200, '[]', 'phone',      1,  1);

-- ----- Weapons ----------------------------------------------
-- weapon_name is the GTA hash (WEAPON_X). item_name is the
-- ox_inventory item name (weapon_x). Either or both work.
INSERT IGNORE INTO `nexdev_donatorsystem_items`
    (`id`, `name`, `description`, `category`, `tags`, `price`, `images`, `weapon_name`, `item_name`, `trending`) VALUES
('demo_wep_pistol',   'Combat Pistol',     'Reliable 9mm sidearm.',                'weapon', '["pistol","sidearm"]',     500,  '[]', 'WEAPON_COMBATPISTOL', 'weapon_combatpistol', 0),
('demo_wep_smg',      'SMG',               'Compact submachine gun, high RoF.',    'weapon', '["smg","automatic","cqb"]', 1200, '[]', 'WEAPON_SMG',          'weapon_smg',          0),
('demo_wep_carbine',  'Carbine Rifle',     'Standard-issue assault rifle.',        'weapon', '["rifle","assault"]',      2000, '[]', 'WEAPON_CARBINERIFLE', 'weapon_carbinerifle', 1),
('demo_wep_pump',     'Pump Shotgun',      'Reliable close-range stopping power.', 'weapon', '["shotgun","cqb"]',        1500, '[]', 'WEAPON_PUMPSHOTGUN',  'weapon_pumpshotgun',  0);

-- ----- Tools ------------------------------------------------
INSERT IGNORE INTO `nexdev_donatorsystem_items`
    (`id`, `name`, `description`, `category`, `tags`, `price`, `images`, `item_name`, `item_count`, `trending`) VALUES
('demo_tool_lockpick',  'Lockpick Set',     'A set of 5 professional lockpicks.',   'tool', '["heist","utility"]',           400, '[]', 'lockpick',       5, 0),
('demo_tool_repairkit', 'Vehicle Repair Kit','Field repairs on the spot.',           'tool', '["vehicle","repair"]',          350, '[]', 'repairkit',      3, 0);

-- ----- Active deal (24h, bundles 3 items at a discount) -----
INSERT IGNORE INTO `nexdev_donatorsystem_deals`
    (`id`, `name`, `description`, `price`, `image`, `items`, `expires_at`) VALUES
('demo_deal_starter', 'Starter Pack', '3 essentials at a discount: a pistol, a medkit, and a repair kit.', 1000, '',
 '["demo_wep_pistol","demo_item_medkit","demo_tool_repairkit"]',
 DATE_ADD(NOW(), INTERVAL 24 HOUR));
