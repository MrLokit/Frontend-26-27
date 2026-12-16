import { pb } from './pocketbase.js';
import { PresentationSchema } from '../schemas/presentation.js';
import type { Presentation } from '../schemas/presentation.js';
import type { RecordModel } from 'pocketbase';

function parseRecordData(record: RecordModel): Presentation {
    const raw = typeof record.data === 'string' ? JSON.parse(record.data) : record.data;
    const result = PresentationSchema.safeParse(raw);
    if (!result.success) {
        console.error('Ошибка валидации данных с сервера:', result.error);
        throw new Error('Сервер вернул невалидную презентацию');
    }
    return { ...result.data, id: record.id };
}

async function getPresentations(): Promise<Presentation[]> {
    const records = await pb.collection('presentations').getList(1, 100, {
        sort: '-updated',
        filter: `user_id = "${pb.authStore.record?.id}"`,
    });
    return records.items.map(parseRecordData);
}

async function getPresentation(id: string): Promise<Presentation> {
    const record = await pb.collection('presentations').getOne(id);
    return parseRecordData(record);
}

async function savePresentation(presentation: Presentation): Promise<Presentation> {
    const validation = PresentationSchema.safeParse(presentation);
    if (!validation.success) {
        const issues = validation.error.issues.map((i) => i.message).join('; ');
        throw new Error(`Ошибка валидации: ${issues}`);
    }

    const payload = {
        user_id: pb.authStore.record!.id,
        name: presentation.name,
        data: JSON.stringify(presentation),
    };

    const isExisting = Boolean(presentation.id && presentation.id.length > 0);

    if (isExisting) {
        try {
            const updated = await pb.collection('presentations').update(presentation.id, payload);
            return { ...presentation, id: updated.id };
        } catch {  }
    }

    const created = await pb.collection('presentations').create(payload);
    return { ...presentation, id: created.id };
}

async function deletePresentation(id: string): Promise<void> {
    await pb.collection('presentations').delete(id);
}

export { getPresentations, getPresentation, savePresentation, deletePresentation };