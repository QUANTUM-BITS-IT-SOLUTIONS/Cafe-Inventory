import { WastageLog } from '../domain/WastageLog';

export interface IWastageRepository {
    logWastage(log: WastageLog): Promise<void>;
    getAllWastage(): Promise<WastageLog[]>;
    getWastageByDateRange(start: Date, end: Date): Promise<WastageLog[]>;
}
