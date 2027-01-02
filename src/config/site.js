// Contact details and services, in one place. Every page reads them from here.
export const EMAIL = 'niyatigroup1@gmail.com';
export const PHONES = [
  { label: '+91 9997070599', href: 'tel:+919997070599' },
  { label: '+91 9412190338', href: 'tel:+919412190338' },
];
export const WHATSAPP = 'https://wa.me/919997070599';
export const TAGLINE = 'Your Growth & Compliance Partner';

export const OFFICE = {
  lines: ['Lane No. 1, 1st Floor, Shanti Vihar,', 'Budaun Road, Bareilly 243001'],
  // Both point at the firm's own Google listing, so they follow it if its pin moves.
  map: 'https://www.google.com/maps?cid=16680542042206030883&z=16&output=embed',
  directions: 'https://maps.app.goo.gl/5dbnpt6Ak3Jagzuk8',
};

export const CA_FIRM = {
  name: 'Shweta Saxena & Associates',
  role: 'Chartered Accountants',
  services: ['Tax and auditing', 'GST and TDS compliance', 'ROC compliance', 'Financial contracts and agreements', 'Litigation service'],
};

export const SOCIALS = {
  facebook: 'https://www.facebook.com/profile.php?id=61578598741738',
  twitter: 'https://x.com/GroupNiyat95176',
  instagram: 'https://www.instagram.com/niyatigroup1/?hl=en',
};

// The order here is the order on the whole site.
export const SERVICES = [
  {
    key: 'tax', path: '/tax', name: 'Taxation & Compliance',
    text: 'Income tax returns, GST and company registration, handled correctly and on time.',
    items: ['Income Tax', 'GST', 'Tax Planning', 'Company Registration'],
  },
  {
    key: 'loan', path: '/loans', name: 'Loan',
    text: 'Help finding the right loan from partner banks and NBFCs.',
    items: ['Personal Loans', 'Business Loans', 'Home Loans', 'Loan Against Property'],
  },
  {
    key: 'investment', path: '/investment', name: 'Investment',
    text: 'Plan your savings for the goals that matter to you and your family.',
    items: ['SIP & Mutual Funds', 'Fixed Deposits', 'Tax-saving Investments', 'Goal Planning'],
  },
  {
    key: 'recruitment', path: '/recruitment', name: 'Job Recruitment',
    text: 'Connecting job seekers with employers, and employers with the right people.',
    items: ['Permanent Staffing', 'Contract Staffing', 'Executive Search', 'Bulk Hiring'],
  },
];
