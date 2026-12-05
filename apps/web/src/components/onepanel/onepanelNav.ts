import type { LucideIcon } from 'lucide-react';
import {
  Home,
  Globe,
  Server,
  Mail,
  ShieldCheck,
  CreditCard,
  User,
  HelpCircle,
  Tag,
  Bot,
  Repeat,
  Clock,
  Layers,
  Cpu,
  ArrowRightLeft,
  Search,
  Wallet,
  Receipt,
} from 'lucide-react';

export interface OnepanelSubItem {
  id: string;
  label: string;
  href: string;
  badge?: string;
}

export interface OnepanelNavGroup {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  pinnable?: boolean;
  children?: OnepanelSubItem[];
}

export interface OnepanelSection {
  id: string;
  title: string;
  collapsible?: boolean;
  items: OnepanelNavGroup[];
}

export const ONEPANEL_PRIMARY_ITEMS: OnepanelNavGroup[] = [
  { id: 'home', label: 'Home', href: '/dashboard', icon: Home },
  {
    id: 'websites',
    label: 'Websites & Hosting',
    href: '/dashboard/hosting-list',
    icon: Server,
    children: [
      { id: 'hosting-cloud', label: 'Cloud Hosting', href: '/dashboard/hosting-list' },
      { id: 'hosting-wp', label: 'WordPress Cloud', href: '/wordpress' },
      { id: 'hosting-staging', label: 'Subdomain Staging', href: '/dashboard/rentals', badge: '100% REBATE' },
      { id: 'hosting-migrate', label: 'Migrations', href: '/hosting/migrate' },
    ],
  },
  {
    id: 'domains',
    label: 'Domains',
    href: '/dashboard/domain-list',
    icon: Globe,
    children: [
      { id: 'dom-list', label: 'Domain Portfolio', href: '/dashboard/domain-list' },
      { id: 'dom-search', label: 'Domain Search', href: '/domains/domain-name-search' },
      { id: 'dom-transfer', label: 'Transfers', href: '/domains/transfer' },
      { id: 'dom-expiring', label: 'Expiring Soon', href: '/dashboard/expiring-soon' },
    ],
  },
  { id: 'emails', label: 'Emails', href: '/dashboard/private-email', icon: Mail },
  { id: 'ssl', label: 'SSL & Security', href: '/dashboard/ssl-certificates', icon: ShieldCheck },
  { id: 'billing', label: 'Billing', href: '/dashboard/billing', icon: CreditCard },
  { id: 'assistant', label: 'AI Agent', href: '/dashboard/assistant', icon: Bot, badge: 'AUTO' },
  { id: 'support', label: 'Support', href: '/dashboard/support', icon: HelpCircle },
  { id: 'offers', label: 'More Services', href: '/dashboard/my-offers', icon: Tag, badge: 'DEALS' },
];

export const ONEPANEL_EXTRA_SECTIONS: OnepanelSection[] = [
  {
    id: 'apps',
    title: 'Onepanel apps',
    collapsible: true,
    items: [
      { id: 'app-rentals', label: 'Staging Leases', href: '/dashboard/rentals', icon: Repeat, pinnable: true, badge: '100%' },
      { id: 'app-starter', label: 'Starter Kit', href: '/apps/business-starter-kit', icon: Layers, pinnable: true, badge: 'New' },
    ],
  },
  {
    id: 'devtools',
    title: 'Dev tools',
    collapsible: true,
    items: [
      { id: 'dev-vps', label: 'VPS & Cloud', href: '/hosting/vps', icon: Cpu, pinnable: true },
      { id: 'dev-dns', label: 'WHOIS & DNS', href: '/domains/whois', icon: Search, pinnable: true },
      { id: 'dev-transfer', label: 'Domain Transfer', href: '/domains/transfer', icon: ArrowRightLeft, pinnable: true },
      { id: 'dev-profile', label: 'Security & 2FA', href: '/dashboard/profile', icon: User, pinnable: true },
    ],
  },
];

export const BILLING_SECONDARY_ITEMS = [
  { id: 'overview', label: 'Subscriptions & Wallet', href: '/dashboard/billing', icon: Wallet },
  { id: 'history', label: 'Payment History', href: '/dashboard/billing?tab=history', icon: Receipt },
  { id: 'methods', label: 'Payment Methods', href: '/dashboard/billing?tab=methods', icon: CreditCard },
  { id: 'expiring', label: 'Upcoming Renewals', href: '/dashboard/expiring-soon', icon: Clock },
];

export const ONEPANEL_QUICK_COMMANDS = [
  { label: 'Onepanel Home', desc: 'Portfolio overview & action checklist', href: '/dashboard' },
  { label: 'Background AI Agent', desc: 'Delegate DNS, expiry & portfolio tasks', href: '/dashboard/assistant' },
  { label: 'Admin Promo Manager', desc: 'Create promos & live countdown timers', href: '/dashboard/admin/promos' },
  { label: 'Domain Portfolio & DNS', desc: 'Manage A, CNAME, MX, TXT, WHOIS & lock', href: '/dashboard/domain-list' },
  { label: 'Cloud Hosting & Catalog', desc: 'Provision NVMe cloud & manage plans', href: '/dashboard/hosting-list' },
  { label: 'Subdomain Staging Leases', desc: 'View staging leases & 100% rebates', href: '/dashboard/rentals' },
  { label: 'Billing, Wallet & Receipts', desc: 'Top up Mobile Money, cards & PDFs', href: '/dashboard/billing' },
  { label: 'Private Business Email', desc: 'Configure @yourdomain.com mailboxes', href: '/dashboard/private-email' },
  { label: 'SSL / TLS Certificates', desc: 'Monitor HTTPS & ACME auto-renewal', href: '/dashboard/ssl-certificates' },
  { label: 'Profile & 2FA Security', desc: 'Update account info & two-factor auth', href: '/dashboard/profile' },
  { label: 'Support Tickets', desc: 'Open or track engineering support tickets', href: '/dashboard/support' },
  { label: 'Register a New Domain', desc: 'Check live availability across 400+ TLDs', href: '/domains/domain-name-search' },
];

