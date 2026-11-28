import Dexie, { type EntityTable } from 'dexie';

export interface PlayerProfileRecord {
  readonly id: 'local';
  readonly coins: number;
  readonly currentLevelId: number;
  readonly highestUnlockedLevel: number;
  readonly totalWordsFound: number;
  readonly updatedAt: number;
}

export type LevelProgressStatus = 'in_progress' | 'completed';

export interface LevelProgressRecord {
  readonly levelId: number;
  readonly status: LevelProgressStatus;
  readonly solvedWords: readonly string[];
  readonly bonusWords: readonly string[];
  readonly revealedCells: readonly string[];
  readonly wheelOrder: readonly string[];
  readonly completedAt?: number;
  readonly updatedAt: number;
}

export type ThemeMode = 'dark' | 'light';

export interface UserSettings {
  readonly soundEnabled: boolean;
  readonly hapticsEnabled: boolean;
  readonly themeMode: ThemeMode;
}

export interface SettingsRecord extends UserSettings {
  readonly id: 'preferences';
  readonly updatedAt: number;
}

export class AlpineWordcraftDB extends Dexie {
  playerProfile!: EntityTable<PlayerProfileRecord, 'id'>;
  levelProgress!: EntityTable<LevelProgressRecord, 'levelId'>;
  settings!: EntityTable<SettingsRecord, 'id'>;

  constructor(databaseName = 'alpine-wordcraft-db') {
    super(databaseName);
    this.version(1).stores({
      playerProfile: '&id',
      levelProgress: '&levelId, status, updatedAt',
      settings: '&id',
    });
  }
}

export function createDatabase(databaseName?: string): AlpineWordcraftDB {
  return new AlpineWordcraftDB(databaseName);
}

export const defaultDb = createDatabase('alpine-wordcraft-db');
