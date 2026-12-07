import { CmsBlock, CmsPageDTO } from '@/types/api';
import { DEMO_PAGES } from '@/lib/demo-data';

export const BLOCK_DEFAULTS: Record<CmsBlock['type'], Record<string, unknown>> = {
  HERO: {
    badge: '100% Zakat Policy • Direct Execution',
    headline: 'Direct Ground Relief Across Rural India',
    subheadline: 'Verified photo & video proof delivered directly to your WhatsApp.',
    ctaLabel: 'Donate Now',
    ctaHref: '/appeals',
  },
  RICH_TEXT: {
    heading: 'Our Shariah & Field Governance',
    markdown:
      'All contributions are executed directly by Act Foundations field teams without sub-granting.',
  },
  IMPACT_STATS: {
    items: [
      { label: 'Zakat Delivered', value: '100%' },
      { label: 'Indian States Served', value: '11' },
      { label: 'Proof Turnaround', value: '< 48h' },
    ],
  },
  CAUSE_GRID: {
    heading: 'Active Appeals',
    limit: 6,
  },
  FAQ: {
    heading: 'Frequently Asked Questions',
    items: [
      {
        q: 'How is ritual and distribution proof delivered?',
        a: 'Within 24–48 hours via WhatsApp Cloud API and Email with high-res photos/video.',
      },
    ],
  },
  COMPLIANCE_DOCS: {
    fcraNotice:
      'Registered under FCRA, Ministry of Home Affairs, Govt. of India. Direct execution only.',
    adminCapPercent: 20,
  },
  CTA_BANNER: {
    title: 'Calculate Your Zakat in 60 Seconds',
    buttonLabel: 'Open Zakat Calculator',
    href: '/zakat',
  },
};

export const INITIAL_CMS_PAGES: CmsPageDTO[] = [
  ...DEMO_PAGES,
  {
    id: 'page_fcra',
    slug: 'fcra-disclosures',
    title: 'FCRA & Financial Disclosures',
    seoTitle: 'FCRA & 80G Compliance Disclosures | Act Foundations',
    seoDescription:
      'Statutory FCRA filings, administrative expense cap compliance, and Shariah audit disclosures.',
    isPublished: true,
    publishedAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-04T10:00:00.000Z',
    blocks: [
      {
        id: 'blk_comp_1',
        type: 'COMPLIANCE_DOCS',
        order: 0,
        isActive: true,
        props: {
          fcraNotice:
            'All foreign contributions are received strictly in our designated SBI New Delhi Main Branch FCRA Account.',
          adminCapPercent: 20,
        },
      },
      {
        id: 'blk_rich_2',
        type: 'RICH_TEXT',
        order: 1,
        isActive: true,
        props: {
          heading: '100% Zakat Ring-Fencing Policy',
          markdown:
            'Zakat donations are segregated in a dedicated sub-ledger with zero administrative deduction.',
        },
      },
    ],
  },
];
