import { pb } from './pocketbase.js';

async function uploadSlideImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', pb.authStore.record!.id);

    const record = await pb.collection('media').create(formData);

    const filename = Array.isArray(record.file) ? record.file[0] : record.file;

    return pb.files.getUrl(record, filename);
}

export { uploadSlideImage };