// Contact details and services, in one place. Every page reads them from here.
export const EMAIL = 'niyatigroup1@gmail.com';
export const PHONES = [
  { label: '+91 9997070599', href: 'tel:+919997070599' },
  { label: '+91 9412190338', href: 'tel:+919412190338' },
];
export const WHATSAPP = 'https://wa.me/919997070599';
export const TAGLINE = 'Your Growth & Compliance Partner';

export const OFFICES = [
  {
    name: 'Head Office',
    lines: ['Rajni Niwas, 616, Ganesh Nagar,', 'Bareilly, Uttar Pradesh 243001'],
    map: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3511.4097404534127!2d79.39968057600883!3d28.34645939701308!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39a001ad1ccdb735%3A0xe77d309c2ea8cc23!2sNiyati%20Tax%20%26%20Financial%20Services!5e0!3m2!1sen!2sin!4v1752819512806!5m2!1sen!2sin',
  },
  {
    name: 'Shanti Vihar Office',
    lines: ['Lane No. 1, 1st Floor, Shanti Vihar,', 'Budaun Road, Bareilly 243001'],
    // Finds the area by name. Replace with the office's own Google Maps embed link when there is one.
    map: 'https://www.google.com/maps?q=Shanti%20Vihar%2C%20Budaun%20Road%2C%20Bareilly%20243001&z=15&output=embed',
  },
];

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
