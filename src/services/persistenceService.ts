import {
  defaultDb,
  type AlpineWordcraftDB,
  type LevelProgressRecord,
  type PlayerProfileRecord,
  type SettingsRecord,
} from '../db/database';

export const DEFAULT_STARTING_COINS = 232;

export function createDefaultProfile(now = Date.now()): PlayerProfileRecord {
  return {
    id: 'local',
    coins: DEFAULT_STARTING_COINS,
    currentLevelId: 1,
    highestUnlockedLevel: 1,
    totalWordsFound: 0,
    updatedAt: now,
  };
}

export function createDefaultSettings(now = Date.now()): SettingsRecord {
  return {
    id: 'preferences',
    soundEnabled: true,
    hapticsEnabled: true,
    themeMode: 'dark',
    updatedAt: now,
  };
}

export interface PersistenceRepository {
  loadProfile(): Promise<PlayerProfileRecord>;
  saveProfile(profile: PlayerProfileRecord): Promise<void>;
  loadLevelProgress(levelId: number): Promise<LevelProgressRecord | undefined>;
  saveLevelProgress(record: LevelProgressRecord): Promise<void>;
  loadSettings(): Promise<SettingsRecord>;
  saveSettings(settings: SettingsRecord): Promise<void>;
  resetAllProgress(): Promise<void>;
}

export function createDexiePersistenceService(
  db: AlpineWordcraftDB = defaultDb,
): PersistenceRepository {
  return {
    async loadProfile(): Promise<PlayerProfileRecord> {
      const existing = await db.playerProfile.get('local');
      if (existing) {
        return existing;
      }
      const initial = createDefaultProfile();
      await db.playerProfile.put(initial);
      return initial;
    },

    async saveProfile(profile: PlayerProfileRecord): Promise<void> {
      await db.playerProfile.put(profile);
    },

    async loadLevelProgress(
      levelId: number,
    ): Promise<LevelProgressRecord | undefined> {
      return db.levelProgress.get(levelId);
    },

    async saveLevelProgress(record: LevelProgressRecord): Promise<void> {
      await db.levelProgress.put(record);
    },

    async loadSettings(): Promise<SettingsRecord> {
      const existing = await db.settings.get('preferences');
      if (existing) {
        return existing;
      }
      const initial = createDefaultSettings();
      await db.settings.put(initial);
      return initial;
    },

    async saveSettings(settings: SettingsRecord): Promise<void> {
      await db.settings.put(settings);
    },

    async resetAllProgress(): Promise<void> {
      await db.transaction(
        'rw',
        db.playerProfile,
        db.levelProgress,
        async () => {
          await db.levelProgress.clear();
          await db.playerProfile.put(createDefaultProfile());
        },
      );
    },
  };
}

export const defaultPersistenceService = createDexiePersistenceService(defaultDb);
