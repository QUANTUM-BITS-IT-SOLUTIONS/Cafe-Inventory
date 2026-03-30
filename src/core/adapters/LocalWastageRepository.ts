import { IWastageRepository } from '../repositories/IWastageRepository';
import { WastageLog } from '../domain/WastageLog';
import { db } from './DexieDatabase';

export class LocalWastageRepository implements IWastageRepository {
    async logWastage(log: WastageLog): Promise<void> {
        await db.wastageLogs.add(log);
    }

    async getAllWastage(): Promise<WastageLog[]> {
        return await db.wastageLogs.orderBy('date').reverse().toArray();
    }

    async getWastageByDateRange(start: Date, end: Date): Promise<WastageLog[]> {
        return await db.wastageLogs
            .where('date')
            .between(start, end)
            .toArray();
    }
}
