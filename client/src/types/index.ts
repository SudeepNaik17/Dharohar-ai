export type UserRole = 'VISITOR' | 'USER' | 'CONTRIBUTOR' | 'ADMIN';
export type LanguageCode = 'en' | 'kn' | 'hi';

export interface UserProfile {
  fullName: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  state: string | null;
  country: string;
  preferredLanguage: LanguageCode;
  expertise: string | null;
  websiteUrl: string | null;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  status: string;
  authProvider: string;
  emailVerified: boolean;
  createdAt: string;
  profile: UserProfile | null;
}

export interface HeritageCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  colorHex: string;
  sortOrder: number;
  _count?: { items: number };
}

export interface HeritageLocation {
  id: string;
  address?: string | null;
  city: string;
  district?: string | null;
  state: string;
  country: string;
  region?: string | null;
  latitude: number;
  longitude: number;
}

export interface HeritageImage {
  id: string;
  imageUrl: string;
  caption?: string | null;
  altText: string;
  attribution?: string | null;
  sortOrder: number;
}

export interface HeritageTimeline {
  id: string;
  yearLabel: string;
  yearNumeric?: number | null;
  title: string;
  description: string;
  era?: string | null;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface HeritageItem {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  shortDescription: string;
  detailedDescription: string;
  historicalBackground: string;
  culturalSignificance: string;
  architecturalInfo?: string | null;
  heritageType: 'TANGIBLE' | 'INTANGIBLE' | 'DOCUMENTARY' | 'NATURAL';
  historicalPeriod: string;
  eraYearStart?: number | null;
  eraYearEnd?: number | null;
  unescoStatus: boolean;
  coverImageUrl: string;
  audioUrl?: string | null;
  videoUrl?: string | null;
  referencesText?: string | null;
  contributorName?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isFeatured: boolean;
  isDemoData: boolean;
  viewCount: number;
  popularityScore: number;
  categoryId: string;
  category: HeritageCategory;
  location: HeritageLocation | null;
  images?: HeritageImage[];
  timelines?: HeritageTimeline[];
  tags?: Tag[];
  archiveResources?: ArchiveResource[];
  reviews?: Array<{
    id: string;
    reviewType: string;
    rating?: number | null;
    comment: string;
    createdAt: string;
    user: { id: string; profile: { fullName: string } | null };
  }>;
  isBookmarked?: boolean;
  hasReviewedTranslation?: boolean;
  createdAt: string;
}

export interface ArchiveResource {
  id: string;
  title: string;
  slug: string;
  description: string;
  resourceType: string;
  fileUrl: string;
  thumbnailUrl?: string | null;
  mimeType?: string | null;
  fileSizeBytes?: number | null;
  historicalDate?: string | null;
  state?: string | null;
  location?: string | null;
  country: string;
  contributorName: string;
  license: string;
  copyrightInfo?: string | null;
  languageCode: string;
  tagsCsv?: string | null;
  status: string;
  isDemoData: boolean;
  downloadAllowed: boolean;
  downloadCount: number;
  heritageItem?: { id: string; title: string; slug: string } | null;
  createdAt: string;
}

export interface CulturalStory {
  id: string;
  title: string;
  slug: string;
  storyType: string;
  summary: string;
  content: string;
  culturalBackground: string;
  historicalImportance: string;
  region: string;
  state: string;
  country: string;
  seasonOrMonth?: string | null;
  coverImageUrl: string;
  audioUrl?: string | null;
  videoUrl?: string | null;
  contributorName: string;
  referencesText?: string | null;
  isFeatured: boolean;
  isDemoData: boolean;
  status: string;
  viewCount: number;
  createdAt: string;
}

export interface Contribution {
  id: string;
  heritageName: string;
  categorySlug: string;
  location: string;
  state: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  historicalPeriod?: string | null;
  description: string;
  historicalBackground: string;
  culturalSignificance: string;
  referencesText?: string | null;
  contributorName: string;
  mediaUrls: string[];
  audioUrl?: string | null;
  videoUrl?: string | null;
  status: 'PENDING' | 'CHANGES_REQUESTED' | 'APPROVED' | 'REJECTED';
  reviewNotes?: string | null;
  publishedHeritageId?: string | null;
  submitter?: { id: string; email: string; role?: string; profile: { fullName: string } | null };
  reviewedAt?: string | null;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface MetaResponse {
  categories: HeritageCategory[];
  states: string[];
  countries: string[];
  historicalPeriods: string[];
  stats: {
    heritageCount: number;
    archiveCount: number;
    storyCount: number;
    statesCount: number;
    approvedContributions: number;
    communityMembers: number;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  linkUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface VerifiedSource {
  id: string;
  type: 'heritage' | 'story' | 'archive';
  title: string;
  subtitle?: string;
  url: string;
  state?: string;
}
