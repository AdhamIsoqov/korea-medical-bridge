import { z } from 'zod';
import {
  articleSchema,
  clinicSchema,
  directionSchema,
  reviewSchema,
  tariffSchema,
  teamMemberSchema,
} from './validators';

export * from './validators';

export const positiveIntIdSchema = z.coerce.number().int().positive();

export const directionReorderSchema = z.union([
  z.object({
    items: z
      .array(
        z.object({
          id: positiveIntIdSchema,
          sortOrder: z.coerce.number().int().min(0).max(9999),
        })
      )
      .min(1),
  }),
  z.object({
    orderedIds: z.array(positiveIntIdSchema).min(1),
  }),
]);

export const directionPatchSchema = directionSchema.partial();
export const tariffPatchSchema = tariffSchema.partial();
export const articlePatchSchema = articleSchema.partial();
export const reviewPatchSchema = reviewSchema.partial();
export const clinicPatchSchema = clinicSchema.partial();
export const teamMemberPatchSchema = teamMemberSchema.partial();
