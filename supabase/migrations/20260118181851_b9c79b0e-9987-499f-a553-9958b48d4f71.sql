-- Add CHECK constraints for input validation on database level

-- Tasks: constrain xp_reward and title length
ALTER TABLE tasks ADD CONSTRAINT tasks_xp_reward_range CHECK (xp_reward BETWEEN 1 AND 200);
ALTER TABLE tasks ADD CONSTRAINT tasks_title_length CHECK (char_length(title) <= 200);

-- Habits: constrain xp_reward, target_count, and title length
ALTER TABLE habits ADD CONSTRAINT habits_xp_reward_range CHECK (xp_reward BETWEEN 1 AND 200);
ALTER TABLE habits ADD CONSTRAINT habits_target_count_range CHECK (target_count BETWEEN 1 AND 100);
ALTER TABLE habits ADD CONSTRAINT habits_title_length CHECK (char_length(title) <= 200);

-- Goals: constrain title and description length
ALTER TABLE goals ADD CONSTRAINT goals_title_length CHECK (char_length(title) <= 200);
ALTER TABLE goals ADD CONSTRAINT goals_description_length CHECK (description IS NULL OR char_length(description) <= 2000);

-- Rewards: constrain shard_cost and title length
ALTER TABLE rewards ADD CONSTRAINT rewards_shard_cost_range CHECK (shard_cost BETWEEN 1 AND 10000);
ALTER TABLE rewards ADD CONSTRAINT rewards_title_length CHECK (char_length(title) <= 200);

-- Profiles: constrain hp and level
ALTER TABLE profiles ADD CONSTRAINT profiles_hp_range CHECK (hp BETWEEN 0 AND 100);
ALTER TABLE profiles ADD CONSTRAINT profiles_level_range CHECK (level >= 1);
ALTER TABLE profiles ADD CONSTRAINT profiles_xp_range CHECK (xp >= 0);
ALTER TABLE profiles ADD CONSTRAINT profiles_shards_range CHECK (shards >= 0);

-- Revoke execute permissions on administrative functions from authenticated users
REVOKE EXECUTE ON FUNCTION calculate_daily_streaks() FROM authenticated;
REVOKE EXECUTE ON FUNCTION calculate_daily_streaks() FROM anon;
REVOKE EXECUTE ON FUNCTION reset_daily_tasks() FROM authenticated;
REVOKE EXECUTE ON FUNCTION reset_daily_tasks() FROM anon;

-- Grant execute only to service_role (for cron jobs)
GRANT EXECUTE ON FUNCTION calculate_daily_streaks() TO service_role;
GRANT EXECUTE ON FUNCTION reset_daily_tasks() TO service_role;