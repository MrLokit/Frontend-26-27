import { PresentationSchema } from '../schemas/presentation.js';
import type { Presentation } from '../schemas/presentation.js';

export function validatePresentation(
    data: unknown
): { ok: true; data: Presentation } | { ok: false; errors: string[] } {
    const result = PresentationSchema.safeParse(data);

    if (result.success) {
        return { ok: true, data: result.data };
    }

    const errors = result.error.issues.map((issue) => {
        const path = issue.path.map((p) => String(p)).join('.');
        return path ? `${path}: ${issue.message}` : issue.message;
    });

    return { ok: false, errors };
}