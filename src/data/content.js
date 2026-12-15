// Page copy. Texts marked "not in the design" were written to fill the
// parts the Figma frame cuts off or leaves as a placeholder.
import { Factory, FileText, Globe, MapPin, Microscope, Package, Ship, Snowflake, Sprout } from 'lucide-react';

export const NAV = [
  { label: 'Products', href: '#products', icon: 'Package' },
  { label: 'Quality & Production', href: '#quality', icon: 'ShieldCheck' },
  { label: 'About', href: '#about', icon: 'Users' },
  { label: 'News', href: '#news', icon: 'Newspaper' },
  { label: 'Contacts', href: '#contacts', icon: 'Phone' },
];

export const STATS = [
  { icon: Globe, value: 55, suffix: '+', label: 'countries we export to' },
  { icon: Factory, value: 50000, suffix: ' t', label: 'annual processing capacity' },
  { icon: MapPin, value: 6, suffix: '', label: 'production sites in Uzbekistan' },
  { icon: Ship, value: 95, suffix: '%+', label: 'of output goes to export' },
];

export const STEPS = [
  { icon: Sprout, title: 'Sourcing', text: "Direct contracts with farms across Uzbekistan's key growing regions." },
  { icon: Factory, title: 'Processing', text: 'Cleaning, calibration and optical sorting on our own lines.' },
  { icon: Microscope, title: 'In-house lab', text: 'Every batch is tested; the results are sent together with the offer.' },
  { icon: Snowflake, title: 'Warehousing', text: '10,000 m² of warehouses, including 1,000 t of cold storage.' },
  { icon: FileText, title: 'Export documents', text: 'A complete document package for your destination market.' },
];

export const PRODUCTS = [
  { img: 'apricots', name: 'Apricots', text: 'Sun-dried apricots, whole and pitted, in conventional and organic lots.', tags: ['Whole', 'Pitted', 'Organic'] },
  { img: 'prunes', name: 'Prunes', text: 'Pitted and unpitted prunes, calibrated by size for retail and industry.', tags: ['Pitted', 'Unpitted', 'Calibrated'] },
  { img: 'dates', name: 'Dates', text: 'Soft and semi-dry dates, supplied in bulk or retail packs.', tags: ['Whole', 'Pitted', 'Bulk'] },
  { img: 'raisins', name: 'Raisins', text: 'Golden, brown and black raisins, cleaned and sorted.', tags: ['Golden', 'Brown', 'Black'] },
  { img: 'cranberries', name: 'Cranberries', text: 'Sweetened dried cranberries, whole and sliced.', tags: ['Whole', 'Sliced', 'Sweetened'] },
  { img: 'figs', name: 'Figs', text: 'Naturally dried figs, whole and diced.', tags: ['Whole', 'Diced', 'Organic'] },
  { img: 'pineapple', name: 'Pineapple rings', text: 'Candied pineapple rings and chunks for retail and bakery.', tags: ['Rings', 'Chunks', 'Candied'] },
  { img: 'banana', name: 'Banana chips', text: 'Crisp banana chips, sweetened or plain.', tags: ['Sweetened', 'Plain', 'Bulk'] },
  // 09–12: not in the design (the frame cuts the row off)
  { img: 'kiwi', name: 'Kiwi', text: 'Dried kiwi slices, natural or lightly sweetened.', tags: ['Sliced', 'Natural', 'Sweetened'] },
  { img: 'mango', name: 'Mango', text: 'Soft dried mango strips for snacks, cereals and bakery.', tags: ['Strips', 'Diced', 'Natural'] },
  { img: 'apple', name: 'Apple rings', text: 'Apple rings and chips, dried without added sugar.', tags: ['Rings', 'Chips', 'No sugar'] },
  { img: 'cherries', name: 'Cherries', text: 'Pitted dried sour and sweet cherries.', tags: ['Pitted', 'Sour', 'Sweet'] },
];

// ports on the globe; Rotterdam's card is the design's, the rest are
// placeholders to check with the logistics team (not in the design)
export const PORTS = [
  { name: 'Port of Rotterdam', country: 'Netherlands', lat: 51.95, lon: 4.14, transit: '22–26 days', route: 'Rail + sea', shipments: 'Monthly' },
  { name: 'Port of Riga', country: 'Latvia', lat: 56.95, lon: 24.1, transit: '12–16 days', route: 'Rail', shipments: 'Twice a month' },
  { name: 'Port of Mersin', country: 'Türkiye', lat: 36.8, lon: 34.63, transit: '14–18 days', route: 'Rail + road', shipments: 'Weekly' },
  { name: 'Jebel Ali', country: 'United Arab Emirates', lat: 25.01, lon: 55.06, transit: '16–20 days', route: 'Rail + sea', shipments: 'Weekly' },
  { name: 'Nhava Sheva', country: 'India', lat: 18.95, lon: 72.95, transit: '18–22 days', route: 'Rail + sea', shipments: 'Twice a month' },
  { name: 'Port of Shanghai', country: 'China', lat: 31.23, lon: 121.47, transit: '14–18 days', route: 'Rail', shipments: 'Weekly' },
];

export const REASONS = [
  { icon: Factory, title: 'One company, full cycle', text: 'Sourcing, processing, quality control, storage and export logistics sit with one team, so lead times and quality never depend on a chain of subcontractors.' },
  { icon: Microscope, title: 'In-house laboratory', text: 'We test raw materials and finished goods ourselves and send the results and specification together with the offer.' },
  { icon: Snowflake, title: 'Warehousing and cold storage', text: '10,000 m² of warehouse space for 15,000 tonnes, plus 1,000 tonnes of cold storage. We ship all season, not only after the harvest.' },
  { icon: FileText, title: 'Documents for your market', text: 'We prepare the full export document package and advise which certificates your destination requires.' },
  { icon: Package, title: 'Private-label packing', text: 'Together with your team we choose packaging and pack sizes to release products under your brand.' },
];

export const CHECKPOINTS = [
  { img: 'beans', title: 'Intake & inspection', text: 'Every delivery is weighed and sampled at the gate.' },
  { img: 'sorting', title: 'Optical sorting', text: 'Colour sorters and inspectors remove every defect.' },
  { img: 'lab', title: 'Lab testing', text: 'Moisture, purity and safety checked for each batch.' },
];

// only ISO 22000's text is in the design; the others are drafts
export const CERTIFICATES = [
  { id: 'ISO 22000', title: 'ISO 22000 — food safety management', text: 'Confirms that food safety risks are controlled at every stage, from raw material intake to shipment. Valid at all six of our sites.' },
  { id: 'FSSC 22000', title: 'FSSC 22000 — food safety system certification', text: 'ISO 22000 plus the additional requirements recognised by the Global Food Safety Initiative (GFSI), asked for by large retail chains.' },
  { id: 'HACCP', title: 'HACCP — hazard analysis and critical control points', text: 'Each critical point of our lines is defined, monitored and recorded, so any deviation is caught before the product moves on.' },
  { id: 'BRCGS', title: 'BRCGS — global standard for food safety', text: 'A GFSI-benchmarked standard required by many UK and EU retailers for private-label suppliers.' },
  { id: 'IFS Food', title: 'IFS Food — international featured standard', text: 'Audits product safety and quality processes to the standard of German, French and Italian retail.' },
  { id: 'GLOBALG.A.P.', title: 'GLOBALG.A.P. — good agricultural practice', text: 'Covers the farms we contract: safe cultivation, traceability and responsible use of water and crop protection.' },
  { id: 'Halal', title: 'Halal — certified for Muslim markets', text: 'Raw materials, processing and packing comply with halal requirements for the Middle East, Malaysia and Indonesia.' },
  { id: 'Kosher', title: 'Kosher — supervised production', text: 'Selected lines are produced under kosher supervision, with certificates issued per product.' },
  { id: 'EU Organic', title: 'EU Organic — organic farming regulation', text: 'Organic lots are grown, processed and stored separately and certified under EU Regulation 2018/848.' },
  { id: 'USDA Organic', title: 'USDA Organic — National Organic Program', text: 'Lets our organic dried fruit be sold as organic in the United States.' },
  { id: 'ISO 9001', title: 'ISO 9001 — quality management', text: 'One documented system for orders, production and claims, audited every year.' },
  { id: 'ISO 14001', title: 'ISO 14001 — environmental management', text: 'Sets targets for energy, water and waste at our sites and tracks them yearly.' },
];

export const CONTACTS = [
  { icon: 'Mail', label: 'Export department', value: 'export@globalex.uz', href: 'mailto:export@globalex.uz' },
  { icon: 'Mail', label: 'General enquiries', value: 'info@globalex.uz', href: 'mailto:info@globalex.uz' },
  { icon: 'MapPin', label: 'Headquarters', value: 'Tashkent, Uzbekistan' },
  { icon: 'Info', label: 'Working hours', value: 'Mon–Fri, 9:00–18:00 (UTC+5)' },
];

export const FOOTER = {
  Products: ['Dried fruits', 'Legumes', 'Nuts & kernels', 'Organic produce', 'Dried vegetables', 'Other products & services'],
  Company: ['Quality & Production', 'About us', 'News', 'Catalogue & presentations', 'Contacts'],
  Contact: ['Tashkent, Uzbekistan', 'export@globalex.uz', 'info@globalex.uz', 'Mon–Fri, 9:00–18:00 (UTC+5)'],
};
