import { SITE_URL } from '@/lib/seoRoutes';

type JsonLdProps = {
  // 'sitewide' → Organization/NGO + WebSite (rendered once in the root layout).
  // 'kontakti' → LocalBusiness/SportsActivityLocation only (rendered on the
  //   contact page); it references the Organization via @id, so org/website are
  //   NOT repeated here to avoid duplicate entity nodes.
  type?: 'sitewide' | 'kontakti';
};

const organization = {
  '@type': ['Organization', 'NGO'],
  '@id': `${SITE_URL}/#organization`,
  name: 'Biedrība «Iespēju Sabiedrība»',
  alternateName: 'DriftaSkola.lv',
  url: SITE_URL,
  logo: `${SITE_URL}/iespeju-sabiedriba-logo.png`,
  email: 'biedriba@driftaskola.lv',
  identifier: {
    '@type': 'PropertyValue',
    propertyID: 'LV registration number',
    value: '40008341122',
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Ganību iela 197/205',
    addressLocality: 'Liepāja',
    postalCode: 'LV-3407',
    addressCountry: 'LV',
  },
  areaServed: [
    { '@type': 'City', name: 'Liepāja' },
    { '@type': 'AdministrativeArea', name: 'Kurzeme' },
    { '@type': 'Country', name: 'Latvia' },
  ],
  foundingLocation: { '@type': 'Place', name: 'Liepāja, Latvia' },
  knowsAbout: [
    'drift training',
    'inclusive motorsport',
    'adaptive motorsport',
    'drift trike training',
    'drift simulator',
    'motorsport for children and youth',
    'accessible motorsport for people with disabilities',
  ],
  // sameAs: add the association's social profile URLs here once they exist.
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'DriftaSkola.lv',
  url: SITE_URL,
  publisher: { '@id': `${SITE_URL}/#organization` },
  inLanguage: ['lv', 'en', 'lt', 'et'],
};

const sportsLocation = {
  '@type': ['LocalBusiness', 'SportsActivityLocation'],
  '@id': `${SITE_URL}/kontakti#sports-location`,
  name: 'DriftaSkola.lv',
  legalName: 'Biedrība «Iespēju Sabiedrība»',
  url: SITE_URL,
  email: 'biedriba@driftaskola.lv',
  image: `${SITE_URL}/og-image.jpg`,
  logo: `${SITE_URL}/logo.png`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Ganību iela 197/205',
    addressLocality: 'Liepāja',
    postalCode: 'LV-3407',
    addressCountry: 'LV',
  },
  // geo: add verified GeoCoordinates (latitude/longitude) of the venue here.
  areaServed: ['Liepāja', 'Kurzeme', 'Latvia'],
  parentOrganization: { '@id': `${SITE_URL}/#organization` },
  priceRange: '€',
};

export function JsonLd({ type = 'sitewide' }: JsonLdProps) {
  const graph = type === 'kontakti' ? [sportsLocation] : [organization, website];

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
      }}
    />
  );
}

export default JsonLd;
