
-- =============================================
-- 1. USERS
-- =============================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth0_id TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    display_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =============================================
-- 2. USER GAMES (OWNED GAMES)
-- =============================================

CREATE TABLE IF NOT EXISTS user_games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    igdb_game_id INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Want to Play',
    rating NUMERIC(3,1),
    review TEXT,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_game_status
        CHECK (status IN ('Want to Play', 'Playing', 'Completed', 'Dropped')),

    CONSTRAINT valid_game_rating
        CHECK (rating IS NULL OR (rating >= 0 AND rating <= 10)),

    CONSTRAINT unique_user_game
        UNIQUE (user_id, igdb_game_id)
);


-- =============================================
-- 3. USER GAME PLATFORMS
-- =============================================

CREATE TABLE IF NOT EXISTS user_game_platforms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_game_id UUID NOT NULL REFERENCES user_games(id) ON DELETE CASCADE,
    igdb_platform_id INTEGER NOT NULL,
    purchase_date DATE,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_game_platform
        UNIQUE (user_game_id, igdb_platform_id)
);


-- =============================================
-- 4. USER FAVORITES
-- =============================================

CREATE TABLE IF NOT EXISTS user_favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    igdb_game_id INTEGER NOT NULL,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_user_favorite
        UNIQUE (user_id, igdb_game_id)
);


-- =============================================
-- 5. USER SETTINGS
-- =============================================

CREATE TABLE IF NOT EXISTS user_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    dark_mode BOOLEAN NOT NULL DEFAULT FALSE,
    grid_size TEXT NOT NULL DEFAULT 'medium',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_grid_size
        CHECK (grid_size IN ('small', 'medium', 'large'))
);
