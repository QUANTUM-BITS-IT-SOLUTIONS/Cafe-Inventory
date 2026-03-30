import { db } from '../adapters/DexieDatabase';
import 'dexie-export-import';

export class BackupService {

    async exportData(): Promise<Blob> {
        try {
            const blob = await db.export(); // Dexie built-in export
            return blob;
        } catch (e) {
            console.error('Export failed', e);
            throw e;
        }
    }

    async importData(file: File): Promise<void> {
        try {
            await db.import(file, {
                overwriteValues: true,
                clearTablesBeforeImport: true
            });
        } catch (e) {
            console.error('Import failed', e);
            throw e;
        }
    }
}
