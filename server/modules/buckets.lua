--
-- Per-player routing-bucket isolation for test drives.
--
-- When a player starts a test drive they're moved to a private bucket
-- (Config.TestDriveBucketBase + source) so they spawn alone at the test
-- drive location, can't run into traffic-vehicle entities owned by the
-- main world, and other players can't see / collide with the test car.
-- The bucket is reset to 0 the moment the drive ends - whether by timer,
-- exit watcher, manual stop, or sudden disconnect.

local M = Nex.module('Buckets')

local DEFAULT_BUCKET = 0
local BASE = (Config and Config.TestDriveBucketBase) or 2000

-- src -> true while the player is in their isolated bucket.  Lets us
-- avoid double-assigning and tidy up on disconnect.
local active = {}

local function bucketFor(src)
    return BASE + tonumber(src)
end

function M.enterTestDrive(src)
    if not src or src <= 0 then return false end
    if active[src] then return true end

    local bucket = bucketFor(src)
    SetPlayerRoutingBucket(src, bucket)
    -- inactive = entities can still stream/persist while empty; the
    -- default 'strict' mode would freeze the world when the player
    -- briefly disconnects mid-drive.
    SetRoutingBucketEntityLockdownMode(bucket, 'inactive')
    active[src] = true

    if Config and Config.Debug then
        print(('^5[nexdev_donatorsystem][buckets]^7 player %s -> bucket %s'):format(src, bucket))
    end
    return true
end

function M.exitTestDrive(src)
    if not src or src <= 0 then return false end
    if not active[src] then
        -- Belt-and-braces: make sure they're in bucket 0 anyway.
        SetPlayerRoutingBucket(src, DEFAULT_BUCKET)
        return true
    end

    SetPlayerRoutingBucket(src, DEFAULT_BUCKET)
    active[src] = nil

    if Config and Config.Debug then
        print(('^5[nexdev_donatorsystem][buckets]^7 player %s -> bucket 0'):format(src))
    end
    return true
end

-- Net events the client awaits before teleport + after teardown.
RegisterNetEvent('nexdev_donatorsystem:server:enterTestDriveBucket', function()
    M.enterTestDrive(source)
end)

RegisterNetEvent('nexdev_donatorsystem:server:exitTestDriveBucket', function()
    M.exitTestDrive(source)
end)

-- ox_lib callback flavour - lets the client await acknowledgement so it
-- doesn't spawn the vehicle in the wrong bucket due to network jitter.
if lib and lib.callback and lib.callback.register then
    lib.callback.register('nexdev_donatorsystem:server:enterTestDriveBucket', function(src)
        return M.enterTestDrive(src)
    end)
    lib.callback.register('nexdev_donatorsystem:server:exitTestDriveBucket', function(src)
        return M.exitTestDrive(src)
    end)
end

-- Clean up if the player drops mid-drive.
AddEventHandler('playerDropped', function()
    if active[source] then active[source] = nil end
end)

-- Reset every isolated player on resource stop so nobody's stranded in
-- a private bucket across a /restart.
AddEventHandler('onResourceStop', function(name)
    if name ~= GetCurrentResourceName() then return end
    for src in pairs(active) do
        SetPlayerRoutingBucket(src, DEFAULT_BUCKET)
    end
    active = {}
end)
