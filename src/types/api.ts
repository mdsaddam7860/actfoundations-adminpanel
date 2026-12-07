export type Role =
  | 'SUPER_ADMIN'
  | 'FINANCE_COMPLIANCE'
  | 'CAMPAIGN_MANAGER'
  | 'FIELD_COORDINATOR'
  | 'DONOR';

export type Currency = 'USD' | 'GBP' | 'EUR' | 'AED' | 'SAR' | 'MYR' | 'INR';

export type FundTag = 'ZAKAT' | 'SADAQAH' | 'QURBANI' | 'AQIQAH' | 'GENERAL' | (string & {});

export interface FundTagDTO {
  id: string;
  code: string;
  slug: string;
  label: string;
  description: string | null;
  showInNav: boolean;
  navHref: string | null;
  sortOrder: number;
  isZakatRingFenced: boolean;
  requiresRitualProof: boolean;
  defaultFcraPurposeCode: string | null;
  badgeColor: string;
  isSystemLocked: boolean;
  isActive: boolean;
}

export type CauseCategory =
  | 'CORE_ISLAMIC_SEASONAL'
  | 'SADAQAH_JARIYAH'
  | 'FOOD_HUNGER_RELIEF'
  | 'SOCIAL_EDUCATION_WELFARE'
  | 'HEALTHCARE_RELIEF';

export type PaymentGateway = 'STRIPE' | 'RAZORPAY' | 'MANUAL_WIRE';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED' | 'DISPUTED';
export type FulfillmentStatus = 'QUEUED' | 'SCHEDULED' | 'EXECUTED' | 'PROOF_SENT';
export type DispatchStatus = 'NOT_SENT' | 'QUEUED' | 'SENT' | 'FAILED';
export type ExecutionMode = 'DIRECT_EXECUTION';

export interface StaffUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  assignedState: string | null;
  totpEnabled?: boolean;
}

export interface StaffLoginResponse {
  requires2FA?: boolean;
  accessToken?: string;
  refreshToken?: string;
  user?: StaffUser;
}

export interface TwoFactorSetupResponse {
  qrDataUrl: string;
  secret: string;
}

export interface CauseTierDTO {
  id: string;
  causeId: string;
  label: string;
  description: string | null;
  slotsCost: number;
  pricesMinor: Partial<Record<Currency, number>>;
  sortOrder: number;
  isActive: boolean;
}

export interface CauseDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: CauseCategory;
  fundTag: FundTag;
  isRecurringEligible: boolean;
  requiresRitualData: boolean;
  fcraPurposeCode: string;
  targetIndianState: string;
  executionMode: ExecutionMode;
  is80gEligible: boolean;
  maxSlotCapacity: number | null;
  soldSlots: number;
  remainingSlots?: number | null;
  istCutoffAt: string | null;
  isCutoffPassed?: boolean;
  hijriLabel: string | null;
  gregorianLabel: string | null;
  heroImageUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  tiers: CauseTierDTO[];
}

export interface NisabBenchmarkCurrency {
  goldNisabMinor: number;
  silverNisabMinor: number;
  recommendedNisabMinor: number;
}

export interface NisabConfigDTO {
  updatedAt: string;
  goldGrams: number;
  silverGrams: number;
  recommendedDefault: 'SILVER' | 'GOLD';
  byCurrency: Record<Currency, NisabBenchmarkCurrency>;
}

export interface RitualFulfillmentDTO {
  id: string;
  lineItemId: string;
  beneficiaryNamesForDua: string[];
  animalOrShareOption: string | null;
  preferredIndianState: string | null;
  assignedDistrict: string | null;
  specialInstructions: string | null;
  coordinatorId: string | null;
  status: FulfillmentStatus;
  whatsappDispatchStatus: DispatchStatus;
  emailDispatchStatus: DispatchStatus;
  dispatchError: string | null;
  scheduledFor: string | null;
  executedAt: string | null;
  proofSentAt: string | null;
  proofMediaUrls: string[];
  whatsappMediaUrls: string[];
  geoLat: string | null;
  geoLng: string | null;
  coordinatorNotes: string | null;
  order?: {
    publicRef: string;
    donorFirstName: string;
    donorLastName: string;
    donorEmail: string;
    donorPhone: string | null;
    currency: Currency;
    totalMinor: number;
    paymentStatus: PaymentStatus;
  };
  cause?: {
    title: string;
    fundTag: FundTag;
  };
}

export interface DonationLineItemDTO {
  id: string;
  orderId: string;
  causeId: string;
  tierId: string | null;
  fundTag: FundTag;
  quantity: number;
  unitAmountMinor: number;
  totalAmountMinor: number;
  slotsReserved: number;
  cause?: { title: string; slug: string };
  fulfillment?: RitualFulfillmentDTO | null;
}

export interface ComplianceRecordDTO {
  id: string;
  orderId: string;
  isForeignContribution: boolean;
  donorNationality: string;
  donorCountry: string;
  donorAddress: string | null;
  donorPan: string | null;
  kycNotes: string | null;
  fcraPurposeCodes: string[];
  targetIndianStates: string[];
  isDirectExecution: boolean;
  exceeds50kInrThreshold: boolean;
  is80gEligible: boolean;
  receiptSerialNumber: string | null;
}

export interface DonationOrderDTO {
  id: string;
  publicRef: string;
  idempotencyKey: string;
  donorEmail: string;
  donorPhone: string | null;
  donorFirstName: string;
  donorLastName: string;
  isAnonymous: boolean;
  currency: Currency;
  totalMinor: number;
  fxRateToInr: string;
  inrEquivalentMinor: number;
  gateway: PaymentGateway;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  gatewaySubId: string | null;
  isRecurring: boolean;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  metaEventId: string;
  utmSource: string | null;
  utmCampaign: string | null;
  lineItems: DonationLineItemDTO[];
  complianceRecord?: ComplianceRecordDTO | null;
  createdAt: string;
}

export interface CmsBlock {
  id: string;
  type: 'HERO' | 'RICH_TEXT' | 'IMPACT_STATS' | 'CAUSE_GRID' | 'FAQ' | 'COMPLIANCE_DOCS' | 'CTA_BANNER';
  order: number;
  isActive: boolean;
  props: Record<string, unknown>;
}

export interface CmsPageDTO {
  id: string;
  slug: string;
  title: string;
  blocks: CmsBlock[];
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

export interface ImpactStoryDTO {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  indianState: string;
  coverImageUrl: string;
  publishedAt: string | null;
  isPublished: boolean;
}

export interface MetaCapiLogDTO {
  id: string;
  orderId: string | null;
  eventName: 'ViewContent' | 'InitiateCheckout' | 'Donate' | 'Purchase';
  eventId: string;
  apiVersion: string;
  httpStatus: number;
  success: boolean;
  responseBody: Record<string, unknown> | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface DashboardKpisDTO {
  totalRaisedInrMinor: number;
  paidOrdersCount: number;
  pendingFulfillmentsCount: number;
  fcraHighValueFlagsCount: number;
  fcraAdminExpenseRatioPct: number;
  fcraAdminExpenseAlert: boolean;
}

export interface ApiErrorPayload {
  code?: string;
  message?: string;
}
