import { z } from 'zod';

/*
 * Backup files.
 *
 * plain-v1 / encrypted-v1 come from the original single-file Daybook.
 * plain-v2 is written by this app.
 */

/** The old app's state. Only the parts we read are checked; the rest is kept as is. */
export const legacyStateSchema = z
  .object({
    v: z.literal(1),
    profile: z.object({ name: z.string().optional() }).loose().optional(),
    settings: z
      .object({
        mode: z.string().optional(),
        theme: z.string().optional(),
        accent: z.string().optional(),
        autoLock: z.number().optional(),
      })
      .loose()
      .optional(),
    security: z
      .object({
        pin: z
          .object({
            algo: z.string(),
            salt: z.string(),
            iter: z.number(),
            hash: z.string(),
            len: z.number(),
          })
          .loose()
          .nullable()
          .optional(),
      })
      .loose()
      .optional(),
    data: z.record(z.string(), z.unknown()).optional(),
  })
  .loose();

export type LegacyState = z.infer<typeof legacyStateSchema>;

export const plainV1Schema = z.object({
  app: z.literal('daybook'),
  format: z.literal('plain-v1'),
  exported: z.number(),
  state: legacyStateSchema,
  images: z.record(z.string(), z.unknown()).optional(),
});

export const encryptedV1Schema = z.object({
  app: z.literal('daybook'),
  format: z.literal('encrypted-v1'),
  exported: z.number(),
  iter: z.number().int().positive(),
  salt: z.string(),
  iv: z.string(),
  data: z.string(),
});

export const plainV2Schema = z.object({
  app: z.literal('daybook'),
  format: z.literal('plain-v2'),
  exported: z.number(),
  state: z.object({
    profile: z.object({ name: z.string() }),
    settings: z.record(z.string(), z.unknown()),
    security: z.record(z.string(), z.unknown()),
    legacyData: z.record(z.string(), z.unknown()).nullable(),
  }),
});

export type PlainV1 = z.infer<typeof plainV1Schema>;
export type EncryptedV1 = z.infer<typeof encryptedV1Schema>;
export type PlainV2 = z.infer<typeof plainV2Schema>;
