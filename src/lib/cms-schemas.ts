import { z } from 'zod';

export const CmsBlockSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    'HERO',
    'RICH_TEXT',
    'IMPACT_STATS',
    'CAUSE_GRID',
    'FAQ',
    'COMPLIANCE_DOCS',
    'CTA_BANNER',
  ]),
  order: z.number().int().nonnegative(),
  isActive: z.boolean(),
  props: z.record(z.unknown()),
});

export const CmsPageSaveSchema = z.object({
  title: z.string().min(2),
  blocks: z.array(CmsBlockSchema),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
  isPublished: z.boolean(),
});
