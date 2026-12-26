import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
  state: z.string().trim().max(80).optional(),
  preferredLanguage: z.enum(['en', 'kn', 'hi']).optional().default('en'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, 'Invalid reset token'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  displayName: z.string().trim().max(60).optional().nullable(),
  bio: z.string().trim().max(600).optional().nullable(),
  location: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  country: z.string().trim().max(80).optional(),
  preferredLanguage: z.enum(['en', 'kn', 'hi']).optional(),
  expertise: z.string().trim().max(160).optional().nullable(),
  websiteUrl: z.string().trim().url('Must be a valid URL').optional().or(z.literal('')).nullable(),
});

export const heritageCreateSchema = z.object({
  title: z.string().trim().min(3).max(180),
  subtitle: z.string().trim().max(240).optional().nullable(),
  shortDescription: z.string().trim().min(15).max(500),
  detailedDescription: z.string().trim().min(30),
  historicalBackground: z.string().trim().min(20),
  culturalSignificance: z.string().trim().min(15),
  architecturalInfo: z.string().trim().optional().nullable(),
  heritageType: z.enum(['TANGIBLE', 'INTANGIBLE', 'DOCUMENTARY', 'NATURAL']).default('TANGIBLE'),
  historicalPeriod: z.string().trim().min(2).max(120),
  eraYearStart: z.coerce.number().int().optional().nullable(),
  eraYearEnd: z.coerce.number().int().optional().nullable(),
  unescoStatus: z.boolean().optional().default(false),
  coverImageUrl: z.string().trim().min(1),
  audioUrl: z.string().trim().optional().nullable(),
  videoUrl: z.string().trim().optional().nullable(),
  referencesText: z.string().trim().optional().nullable(),
  contributorName: z.string().trim().max(120).optional().nullable(),
  categoryId: z.string().min(1),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional().default('PUBLISHED'),
  isFeatured: z.boolean().optional().default(false),
  location: z.object({
    address: z.string().trim().optional().nullable(),
    city: z.string().trim().min(1),
    district: z.string().trim().optional().nullable(),
    state: z.string().trim().min(1),
    country: z.string().trim().default('India'),
    region: z.string().trim().optional().nullable(),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
  }),
  tags: z.array(z.string().trim().min(1).max(40)).optional().default([]),
  timelines: z
    .array(
      z.object({
        yearLabel: z.string().trim().min(1),
        yearNumeric: z.coerce.number().int().optional().nullable(),
        title: z.string().trim().min(2),
        description: z.string().trim().min(5),
        era: z.string().trim().optional().nullable(),
      })
    )
    .optional()
    .default([]),
});

export const heritageUpdateSchema = heritageCreateSchema.partial();

export const contributionCreateSchema = z.object({
  heritageName: z.string().trim().min(3, 'Heritage name is required').max(180),
  categorySlug: z.string().trim().min(1, 'Category is required'),
  location: z.string().trim().min(2, 'Location is required').max(160),
  state: z.string().trim().min(2, 'State is required').max(80),
  country: z.string().trim().default('India'),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  historicalPeriod: z.string().trim().max(120).optional().nullable(),
  description: z.string().trim().min(20, 'Please provide a descriptive overview (min 20 characters)'),
  historicalBackground: z.string().trim().min(20, 'Please provide historical background'),
  culturalSignificance: z.string().trim().min(15, 'Please describe cultural significance'),
  referencesText: z.string().trim().optional().nullable(),
  contributorName: z.string().trim().min(2, 'Contributor name is required').max(120),
  mediaUrls: z.array(z.string().trim().min(1)).optional().default([]),
  audioUrl: z.string().trim().optional().nullable(),
  videoUrl: z.string().trim().optional().nullable(),
});

export const contributionReviewSchema = z.object({
  status: z.enum(['PENDING', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED']),
  reviewNotes: z.string().trim().max(1000).optional().nullable(),
  coverImageUrl: z.string().trim().optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
});

export const archiveCreateSchema = z.object({
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10),
  resourceType: z.enum([
    'PHOTOGRAPH',
    'DOCUMENT',
    'MANUSCRIPT',
    'AUDIO',
    'FOLK_SONG',
    'ORAL_HISTORY',
    'VIDEO',
    'ARTWORK',
    'MAP',
    'RESEARCH_PAPER',
  ]),
  fileUrl: z.string().trim().min(1),
  thumbnailUrl: z.string().trim().optional().nullable(),
  mimeType: z.string().trim().optional().nullable(),
  fileSizeBytes: z.coerce.number().int().nonnegative().optional().nullable(),
  historicalDate: z.string().trim().max(80).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  country: z.string().trim().default('India'),
  contributorName: z.string().trim().min(2).max(120),
  license: z.string().trim().default('CC BY-NC-SA 4.0'),
  copyrightInfo: z.string().trim().max(400).optional().nullable(),
  languageCode: z.enum(['en', 'kn', 'hi']).default('en'),
  tagsCsv: z.string().trim().max(300).optional().nullable(),
  downloadAllowed: z.boolean().optional().default(true),
  heritageItemId: z.string().optional().nullable(),
});

export const storyCreateSchema = z.object({
  title: z.string().trim().min(3).max(180),
  storyType: z.enum([
    'FESTIVAL',
    'CUSTOM',
    'FOLK_DANCE',
    'MUSIC',
    'LANGUAGE',
    'RECIPE',
    'HANDICRAFT',
    'INDIGENOUS_KNOWLEDGE',
    'ORAL_TRADITION',
  ]),
  summary: z.string().trim().min(15).max(500),
  content: z.string().trim().min(30),
  culturalBackground: z.string().trim().min(15),
  historicalImportance: z.string().trim().min(15),
  region: z.string().trim().min(2).max(120),
  state: z.string().trim().min(2).max(80),
  country: z.string().trim().default('India'),
  seasonOrMonth: z.string().trim().max(80).optional().nullable(),
  coverImageUrl: z.string().trim().min(1),
  audioUrl: z.string().trim().optional().nullable(),
  videoUrl: z.string().trim().optional().nullable(),
  contributorName: z.string().trim().min(2).max(120),
  referencesText: z.string().trim().optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional().default('PUBLISHED'),
});

export const bookmarkCreateSchema = z.object({
  heritageItemId: z.string().min(1),
  note: z.string().trim().max(300).optional().nullable(),
});

export const reviewCreateSchema = z.object({
  reviewType: z.enum(['FEEDBACK', 'CORRECTION', 'ADDITIONAL_INFO']).default('FEEDBACK'),
  rating: z.coerce.number().int().min(1).max(5).optional().nullable(),
  comment: z.string().trim().min(8, 'Please enter at least 8 characters').max(1500),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(2).max(1500),
  conversationId: z.string().optional().nullable(),
  sessionId: z.string().optional().nullable(),
  language: z.enum(['en', 'kn', 'hi']).default('en'),
});

export const aiSummarizeSchema = z.object({
  text: z.string().trim().min(40, 'Text must be at least 40 characters').max(12000),
  title: z.string().trim().max(180).optional(),
  language: z.enum(['en', 'kn', 'hi']).default('en'),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(['VISITOR', 'USER', 'CONTRIBUTOR', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
});
