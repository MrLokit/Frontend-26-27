import { z } from 'zod';

export const BackgroundSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('none') }),
    z.object({ type: z.literal('color'), color: z.string() }),
    z.object({ type: z.literal('image'), url: z.string() }),
    z.object({
        type: z.literal('gradient'),
        colors: z.array(z.string()),
        angle: z.number().optional(),
    }),
]);

export const BaseSlideObjectSchema = z.object({
    id: z.string(),
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
});

export const TextObjectSchema = BaseSlideObjectSchema.extend({
    type: z.literal('text'),
    content: z.string(),
    fontFamily: z.string(),
    fontSize: z.number(),
    fontColor: z.string(),
});

export const ImageObjectSchema = BaseSlideObjectSchema.extend({
    type: z.literal('image'),
    url: z.string(),
});

export const SlideObjectSchema = z.discriminatedUnion('type', [
    TextObjectSchema,
    ImageObjectSchema,
]);

export const SlideSchema = z.object({
    id: z.string(),
    name: z.string(),
    background: BackgroundSchema,
    objects: z.array(SlideObjectSchema),
});

export const PresentationSchema = z.object({
    id: z.string(),
    name: z.string().min(1, 'Название не может быть пустым').max(200),
    slides: z.array(SlideSchema),
});

export const TextObjectDataSchema = TextObjectSchema.omit({ id: true, type: true });
export const ImageObjectDataSchema = ImageObjectSchema.omit({ id: true, type: true });

export type Background = z.infer<typeof BackgroundSchema>;
export type BaseSlideObject = z.infer<typeof BaseSlideObjectSchema>;
export type TextObject = z.infer<typeof TextObjectSchema>;
export type ImageObject = z.infer<typeof ImageObjectSchema>;
export type SlideObject = z.infer<typeof SlideObjectSchema>;
export type Slide = z.infer<typeof SlideSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;
export type TextObjectData = z.infer<typeof TextObjectDataSchema>;
export type ImageObjectData = z.infer<typeof ImageObjectDataSchema>;