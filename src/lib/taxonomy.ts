// Hub taxonomy: 8 categories and 51 subcategories from the 16-hub research (blog16/taxonomy.md, round 21).
// Listing URLs: /blog/banking/<category>/ and /blog/banking/<category>/<subcategory>/. Post URLs stay flat.

export interface Subcategory {
  readonly slug: string;
  readonly title: string;
}

export interface Category {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly subcategories: readonly Subcategory[];
}

const sub = (slug: string, title: string): Subcategory => ({ slug, title });

export const CATEGORIES: readonly Category[] = [
  {
    slug: 'accounts-deposits',
    title: 'Bank accounts and deposits',
    description:
      'Savings and current accounts, FDs and RDs, DICGC deposit insurance, NRI accounts, nominations, lockers and dormant accounts.',
    subcategories: [
      sub('savings-accounts', 'Savings accounts'),
      sub('fixed-recurring-deposits', 'Fixed and recurring deposits'),
      sub('deposit-safety', 'Deposit safety'),
      sub('nri-accounts', 'NRI accounts'),
      sub('nominations-lockers-joint', 'Nominations, lockers and joint accounts'),
      sub('unclaimed-dormant', 'Unclaimed and dormant accounts'),
    ],
  },
  {
    slug: 'upi-payments',
    title: 'UPI and payments',
    description:
      'UPI limits and AutoPay, debit cards, NEFT, RTGS and IMPS, wallets and FASTag, money sent abroad, and fraud and dispute rules.',
    subcategories: [
      sub('upi', 'UPI'),
      sub('debit-cards', 'Debit cards'),
      sub('bank-transfers-cheques', 'Bank transfers and cheques'),
      sub('bills-wallets-fastag', 'Bills, wallets and FASTag'),
      sub('international-money', 'International money'),
      sub('fraud-and-disputes', 'Fraud and disputes'),
    ],
  },
  {
    slug: 'loans',
    title: 'Loans and borrowing',
    description:
      'Home, personal, gold, vehicle and education loans, digital lending and BNPL, prepayment and recovery rules.',
    subcategories: [
      sub('home-loans', 'Home loans'),
      sub('personal-loans', 'Personal loans'),
      sub('digital-lending-bnpl', 'Digital lending and BNPL'),
      sub('gold-loans', 'Gold loans'),
      sub('secured-loans', 'Secured loans'),
      sub('vehicle-loans', 'Vehicle loans'),
      sub('education-loans', 'Education loans'),
      sub('repayment-recovery', 'Repayment and recovery'),
    ],
  },
  {
    slug: 'credit-score',
    title: 'Credit scores and reports',
    description:
      'How CIBIL, Experian, Equifax and CRIF score you, reading your report, fixing errors, building credit and getting out of debt.',
    subcategories: [
      sub('how-scores-work', 'How scores work'),
      sub('reading-your-report', 'Reading your report'),
      sub('fixing-errors', 'Fixing errors'),
      sub('building-credit', 'Building credit'),
      sub('debt-recovery', 'Getting out of debt'),
    ],
  },
  {
    slug: 'credit-cards',
    title: 'Credit cards',
    description:
      'RBI card rules, billing cycles, rewards maths, fees and lifetime-free cards, travel and forex, RuPay on UPI and EMI offers.',
    subcategories: [
      sub('card-rules', 'Card rules'),
      sub('rewards-points', 'Rewards and points'),
      sub('fees-lifetime-free', 'Fees and lifetime-free cards'),
      sub('travel-lounges-forex', 'Travel, lounges and forex'),
      sub('rupay-upi-cards', 'RuPay cards on UPI'),
      sub('card-types', 'Card types'),
      sub('emi-and-bill-payments', 'EMI and bill payments'),
      sub('devaluations-tracker', 'Devaluations tracker'),
    ],
  },
  {
    slug: 'health-insurance',
    title: 'Health insurance',
    description:
      'Choosing a policy, top-ups, senior citizen cover, waiting periods and portability, claims, group and public cover, riders.',
    subcategories: [
      sub('choosing-a-policy', 'Choosing a policy'),
      sub('top-up-super-top-up', 'Top-up and super top-up'),
      sub('senior-citizen-cover', 'Senior citizen cover'),
      sub('waiting-periods-portability', 'Waiting periods and portability'),
      sub('claims-cashless', 'Claims and cashless'),
      sub('group-and-public-cover', 'Group and public cover'),
      sub('critical-illness-and-riders', 'Critical illness and riders'),
    ],
  },
  {
    slug: 'life-insurance',
    title: 'Term and life insurance',
    description:
      'Term plans, sizing your cover, riders, ULIPs and endowment plans, claims and disclosure, and how other countries compare.',
    subcategories: [
      sub('term-plans', 'Term plans'),
      sub('cover-sizing', 'Cover sizing'),
      sub('riders-and-disability', 'Riders and disability'),
      sub('ulip-endowment', 'ULIPs and endowment plans'),
      sub('claims-and-disclosure', 'Claims and disclosure'),
      sub('life-insurance-global', 'Life insurance around the world'),
    ],
  },
  {
    slug: 'general-insurance',
    title: 'Motor, travel, home and other insurance',
    description: 'Motor, travel and home insurance, cyber, pet and gadget cover, buying and complaints.',
    subcategories: [
      sub('motor-insurance', 'Motor insurance'),
      sub('travel-insurance', 'Travel insurance'),
      sub('home-insurance', 'Home insurance'),
      sub('cyber-pet-gadget', 'Cyber, pet and gadget cover'),
      sub('buying-and-complaints', 'Buying and complaints'),
    ],
  },
];

export function findCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function findSubcategory(categorySlug: string, subSlug: string): Subcategory | undefined {
  return findCategory(categorySlug)?.subcategories.find((s) => s.slug === subSlug);
}

export function categoryHref(categorySlug: string): string {
  return `/${categorySlug}/`;
}

export function subcategoryHref(categorySlug: string, subSlug: string): string {
  return `/${categorySlug}/${subSlug}/`;
}

export function postHref(slug: string): string {
  return `/${slug}/`;
}
