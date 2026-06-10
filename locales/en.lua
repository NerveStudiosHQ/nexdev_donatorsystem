-- nex_donatorsystem :: locales/en.lua
--
-- The {currency} and {shop} placeholders are substituted at runtime
-- by the T() helper, so strings stay brand-agnostic and admins can
-- rename either via Config.

Locales = Locales or {}

Locales['en'] = {
    -- General
    coin_shop = '{shop}',

    -- Client notifications
    test_drive_ended = 'Test drive ended.',
    test_drive_already_active = 'Test drive already active',
    vehicle_not_found = 'Vehicle not found',
    failed_load_vehicle = 'Failed to load vehicle model',
    test_drive_started = 'Test drive started! %d seconds.',
    test_drive_started_msg = 'Test drive started',
    failed_spawn_vehicle = 'Failed to spawn vehicle. Check your garage.',
    vehicle_purchased = 'Vehicle purchased and spawned! Plate: %s',
    vehicle_in_garage = 'Vehicle purchased! It\'s waiting in your garage. Plate: %s',

    -- Server messages
    no_permission = 'No permission',
    player_not_found = 'Player not found',
    item_not_found = 'Item not found',
    not_enough_coins = 'Not enough {currency}',
    failed_register_vehicle = 'Failed to register vehicle',
    failed_give_item = 'Failed to give item. Contact an admin.',
    failed_give_weapon = 'Failed to give weapon. Contact an admin.',
    purchase_successful = 'Purchase successful',
    invalid_order_number = 'Invalid order number',
    invalid_order_detailed = 'Invalid order number. Make sure you purchased a {currency} package and entered the correct order number (e.g. tbx-xxxxxxxxxxxxx-xxxxxx).',
    order_already_redeemed = 'This order has already been redeemed',
    successfully_redeemed = 'Successfully redeemed %d {currency}',
    target_not_found = 'Target player not found or offline',
    received_coins_gift = 'You received %d {currency} as a gift!',
    received_coins = 'You received %d {currency}!',
    coins_set_to = 'Your {currency} balance has been set to %d',
    invalid_data = 'Invalid data',
    invalid_target_amount = 'Invalid target or amount',

    -- Admin messages
    item_name_required = 'Item name is required',
    item_id_exists = 'An item with this ID already exists',
    item_created = 'Item "%s" created successfully',
    item_id_required = 'Item ID is required',
    item_updated = 'Item "%s" updated successfully',
    item_deleted = 'Item deleted successfully',
    category_name_required = 'Category name is required',
    category_exists = 'A category with this name already exists',
    category_created = 'Category "%s" created successfully',
    category_id_required = 'Category ID is required',
    category_not_found = 'Category not found',
    category_updated = 'Category "%s" updated successfully',
    category_deleted = 'Category deleted successfully',
    deal_name_required = 'Deal name is required',
    valid_expiry_required = 'Valid expiry time is required',
    deal_items_limit = 'Select 1-10 items for the deal',
    deal_created = 'Deal "%s" created successfully',
    deal_id_required = 'Deal ID is required',
    deal_deleted = 'Deal deleted successfully',
    deal_not_found = 'Deal not found or expired',
    deal_no_items = 'Deal has no items',
    deal_purchased = 'Deal purchased successfully!',
    all_cleared = 'All packages, categories, and deals have been cleared',
    gave_coins = 'Gave %d {currency} to player %s',
    set_coins_msg = 'Set player %s {currency} to %d',
    settings_saved = 'Settings saved',
    settings_reset = 'Settings reset to defaults',

    -- Command usage
    usage_givecoins = 'Usage: /givecoins [id] [amount]',
    usage_setcoins = 'Usage: /setcoins [id] [amount]',

    -- NUI - Navigation
    ui_home = 'Home',
    ui_tutorial = 'Tutorial',
    ui_redeem = 'Redeem',
    ui_admin = 'Admin',

    -- NUI - Home page
    ui_browse_items = 'Browse Items',
    ui_explore_items = 'Explore all available items.',
    ui_search_placeholder = 'Search item here ...',
    ui_browse = 'Browse %s',
    ui_explore = 'Explore all available %s in the shop',
    ui_search = 'Search %s here ...',
    ui_coins = '{currency}',

    -- NUI - Tutorial
    ui_tutorial_desc = 'This section will show you all the required knowledge on how to use this system',
    ui_step_1 = 'Step 1',
    ui_step_2 = 'Step 2',
    ui_step_3 = 'Step 3',
    ui_step_3_title = 'Step 3 - How to Gift',
    ui_tutorial_step_1 = 'First get the TBX ID from here:',
    ui_tutorial_step_2 = 'Once you have the TBX ID, go to redeem and paste the TBX ID in the redeem box',
    ui_tutorial_step_3 = 'Optionally, if you want to gift it to someone, press "Gift to Someone". They must be online to do this. Put their server ID and then paste the TBX ID and they will receive the {currency}.',

    -- NUI - Payment overlay
    ui_confirm_payment = 'Confirm Payment',
    ui_confirm_question = 'Are you sure you want to confirm it?',
    ui_cancel = 'Cancel',
    ui_confirm = 'Confirm',
    ui_test_drive = 'Test Drive',

    -- NUI - Redeem overlay
    ui_redeem_settings = 'Redeem Settings',
    ui_redeem_desc = 'Enter your Tebex order number to redeem {currency}.',
    ui_redeem_yourself = 'Redeem Yourself',
    ui_gift_someone = 'Gift Someone',
    ui_player_id = 'Player ID',
    ui_enter_player_id = 'Enter player id ...',
    ui_enter_redeem_key = 'Enter Redeem Key',
    ui_redeem_placeholder = 'tbx-xxxxxxxxxxxxx-xxxxxx',

    -- NUI - Admin panel
    ui_admin_panel = 'Admin Panel',
    ui_close = 'Close',
    ui_admin_center = 'Admin Center',
    ui_creator_center = 'Creator Center',
    ui_player_management = 'Player Management',
    ui_customize_ui = 'Customize UI',
    ui_total_packages = 'Total Packages',
    ui_total_sales = 'Total Sales',
    ui_coins_spent_24h = '{currency} Spent (24h)',
    ui_active_players = 'Active Players',
    ui_recent_transactions = 'Recent Transactions',
    ui_top_selling = 'Top Selling Items',

    -- NUI - Creator center
    ui_create_package = '+ Create Package',
    ui_create_category = '+ Create Category',
    ui_create_deal = '+ Create Special Deal',
    ui_clear_all = 'Clear All Packages, Categories & Deals',
    ui_custom_categories = 'Custom Categories',
    ui_active_deals = 'Active Deals',
    ui_existing_packages = 'Existing Packages',

    -- NUI - Player management
    ui_search_player = 'Search player by ID or name...',
    ui_give_coins = 'Give {currency}',
    ui_set_coins = 'Set {currency}',
    ui_online_players = 'Online Players',
    ui_refresh = 'Refresh',
    ui_id = 'ID',
    ui_name = 'Name',
    ui_actions = 'Actions',
    ui_activity_logs = 'Activity Logs',
    ui_amount = 'Amount',
    ui_enter_amount = 'Enter amount...',

    -- NUI - Customize UI
    ui_colors = 'Colors',
    ui_accent_color = 'Accent Color',
    ui_bg_color = 'Background Color',
    ui_text_color = 'Text Color',
    ui_error_color = 'Error Color',
    ui_card_border_color = 'Card Border Color',
    ui_background = 'Background',
    ui_image_url = 'Image URL',
    ui_opacity = 'Opacity',
    ui_blur = 'Blur',
    ui_cards = 'Cards',
    ui_bg_opacity = 'Background Opacity',
    ui_border_radius = 'Border Radius',
    ui_coin_icon = '{currency} Icon',
    ui_icon_url = 'Icon URL',
    ui_save_settings = 'Save Settings',
    ui_reset_defaults = 'Reset to Defaults',

    -- NUI - Create modals
    ui_create_package_title = 'Create Package',
    ui_edit_package_title = 'Edit Package',
    ui_description = 'Description',
    ui_price_coins = 'Price ({currency})',
    ui_type = 'Type',
    ui_vehicle = 'Vehicle',
    ui_item = 'Item',
    ui_weapon = 'Weapon',
    ui_tool = 'Tool',
    ui_category = 'Category',
    ui_category_optional = '(optional - assign to a custom category tab)',
    ui_none_default = 'None (Default)',
    ui_spawn_name = 'Spawn Name',
    ui_spawn_hint = '(GTA model name, e.g. adder)',
    ui_item_name = 'Item Name',
    ui_item_hint = '(inventory item)',
    ui_count = 'Count',
    ui_weapon_name = 'Weapon Name',
    ui_weapon_hint = '(GTA weapon hash - leave empty if using inventory item below)',
    ui_icon = 'Icon',
    ui_icon_hint = '(shown in nav tab)',
    ui_tags = 'Tags (comma separated)',
    ui_mark_trending = 'Mark as Trending Deal',
    ui_create = 'Create',
    ui_save = 'Save',
    ui_live_preview = 'Live Preview',

    -- NUI - Deal modal
    ui_create_deal_title = 'Create Special Deal',
    ui_expires_in = 'Expires In',
    ui_select_items = 'Select Items (Max 10)',
    ui_search_items = 'Search items...',

    -- NUI - Deal purchase
    ui_confirm_deal = 'Confirm Deal Purchase',
    ui_items_included = 'Items included:',

    -- NUI - Delete confirm
    ui_confirm_delete = 'Confirm Delete',
    ui_delete_msg = 'Are you sure you want to delete "%s"? This cannot be undone.',
    ui_delete = 'Delete',

    -- NUI - Clear all
    ui_clear_all_title = 'Clear All Data',
    ui_clear_all_msg = 'This will permanently delete all packages, categories, and deals from the shop. This action cannot be undone.',
    ui_clear_everything = 'Clear Everything',

    -- NUI - Misc
    ui_expired = 'EXPIRED',
    ui_no_image = 'No Image',
    ui_edit = 'Edit',
    ui_trending = 'Trending',
    ui_enter_name = 'Enter name...',
    ui_enter_description = 'Enter description...',
    ui_enter_price = 'Enter price...',
    ui_enter_deal_name = 'Enter deal name...',
    ui_enter_image_url = 'Enter image URL...',
}
