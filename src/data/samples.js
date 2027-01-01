// The sample sites shown in the hero. Each look is [background, text, accent, text on accent].
export const KINDS = [
  {
    id: 'shop', label: 'Shop', name: 'Sharma Flowers', need: 'an online store',
    line: 'Fresh garlands, made this morning', cta: 'Order now', route: '/orders',
    head: 'Order', rows: [['Jasmine string', '₹60'], ['Rose garland', '₹150']], added: ['Marigold garland', '₹120'],
    looks: [['#FFF6DF', '#3B1A0A', '#D9481C', '#FFFFFF'], ['#1F4D33', '#FDF3D8', '#FFC531', '#26200B'], ['#F8D3DC', '#4A0F26', '#9C1746', '#FFFFFF']],
  },
  {
    id: 'food', label: 'Restaurant', name: 'Annapurna Thali', need: 'a website',
    line: 'A proper thali, cooked when you order', cta: 'Book a table', route: '/bookings',
    head: 'Booking', rows: [['Table for 2', '7:30 pm'], ['Table for 6', '7:00 pm']], added: ['Table for 4', '8:00 pm'],
    looks: [['#7A1E16', '#FFEFD9', '#FFB938', '#3A0D08'], ['#F3F0E4', '#1E3322', '#2F6B3C', '#FFFFFF'], ['#FFCB47', '#3A1405', '#B3260E', '#FFFFFF']],
  },
  {
    id: 'clinic', label: 'Clinic', name: 'Asha Clinic', need: 'a website',
    line: 'Book your visit in under a minute', cta: 'Book a visit', route: '/visits',
    head: 'Visit', rows: [['General check', '10:15 am'], ['Eye test', '9:45 am']], added: ['Child check-up', '11:00 am'],
    looks: [['#E3F2F1', '#0D3B40', '#0B7A75', '#FFFFFF'], ['#123C69', '#F2F7FF', '#8ED6C4', '#0A2540'], ['#FBE9E2', '#3F2130', '#C5405B', '#FFFFFF']],
  },
  {
    id: 'factory', label: 'Factory', name: 'Verma Steel', need: 'business software',
    line: 'Steel parts, cut to your drawing', cta: 'Ask for a price', route: '/quotes',
    head: 'Quote', rows: [['Base plate', '200 pcs'], ['Side frame', '80 pcs']], added: ['Bracket', '500 pcs'],
    looks: [['#22303C', '#EEF3F6', '#FF8A3D', '#26130A'], ['#E7E9EA', '#17212B', '#1F5FBF', '#FFFFFF'], ['#F2C230', '#1D1D1F', '#1D1D1F', '#FFFFFF']],
  },
  {
    id: 'travel', label: 'Travel', name: 'Bastar Road Trips', need: 'a website',
    line: 'Take the slow road to the waterfalls', cta: 'Plan my trip', route: '/trips',
    head: 'Trip', rows: [['Kanger Valley', '3 days'], ['Jagdalpur', '1 day']], added: ['Chitrakote Falls', '2 days'],
    looks: [['#CFE8F3', '#0F2F45', '#E4572E', '#FFFFFF'], ['#14453D', '#F4F7E8', '#F5B841', '#1F1A07'], ['#FCE1C3', '#45205B', '#6B2FA0', '#FFFFFF']],
  },
];
