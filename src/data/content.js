export const PRODUCTS = [
  { img: 'apricots', name: 'Apricots', text: 'Sun-dried apricots, whole and pitted, in conventional and organic lots.' },
  { img: 'prunes', name: 'Prunes', text: 'Pitted and unpitted prunes, calibrated by size for retail and industry.' },
  { img: 'dates', name: 'Dates', text: 'Soft and semi-dry dates, supplied in bulk or retail packs.' },
  { img: 'raisins', name: 'Raisins', text: 'Golden, brown and black raisins, cleaned and sorted.' },
  { img: 'cranberries', name: 'Cranberries', text: 'Sweetened dried cranberries, whole and sliced.' },
  { img: 'figs', name: 'Figs', text: 'Naturally dried figs, whole and diced.' },
  { img: 'pineapple', name: 'Pineapple rings', text: 'Candied pineapple rings and chunks for retail and bakery.' },
  { img: 'banana', name: 'Banana chips', text: 'Crisp banana chips, sweetened or plain.' },
  { img: 'kiwi', name: 'Kiwi', text: 'Dried kiwi slices, natural or lightly sweetened.' },
  { img: 'mango', name: 'Mango', text: 'Soft dried mango strips for snacks, cereals and bakery.' },
  { img: 'apple', name: 'Apple rings', text: 'Apple rings and chips, dried without added sugar.' },
  { img: 'cherries', name: 'Cherries', text: 'Pitted dried sour and sweet cherries.' },
];

// Curated separately so the future catalogue can grow without changing the homepage.
const featured = ['apricots', 'prunes', 'dates', 'raisins', 'cranberries', 'figs', 'pineapple', 'banana'];
export const FEATURED = featured.map(id => PRODUCTS.find(product => product.img === id));

export const PORTS = [
  { name: 'Port of Rotterdam', lat: 51.95, lon: 4.14 },
  { name: 'Port of Riga', lat: 56.95, lon: 24.1 },
  { name: 'Port of Mersin', lat: 36.8, lon: 34.63 },
  { name: 'Jebel Ali', lat: 25.01, lon: 55.06 },
  { name: 'Nhava Sheva', lat: 18.95, lon: 72.95 },
  { name: 'Port of Shanghai', lat: 31.23, lon: 121.47 },
];

export const CERTIFICATES = ['ISO 22000', 'FSSC 22000', 'HACCP', 'BRCGS', 'IFS Food', 'GLOBALG.A.P.', 'Halal', 'Kosher', 'EU Organic', 'USDA Organic', 'ISO 9001', 'ISO 14001'].map(id => ({ id }));
