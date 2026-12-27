import { shiftDateOnly, todayDateOnly } from '../utils/date.js';

/**
 * Sample wedding ledger used for demos and UI previews.
 * Dates are generated relative to the day the demo is seeded so the ledger always feels current.
 */
export function buildDemoData(baseDate = todayDateOnly()) {
  const settings = {
    coupleName1: 'រតនា',
    coupleName2: 'មាលា',
    weddingDate: baseDate,
    venue: 'សាលាបុណ្យ មង្គលសិរី ភ្នំពេញ',
    baseCurrency: 'KHR',
    exchangeRate: 4100,
  };

  const sampleGifts = [
    // Yesterday — early guests and relatives
    { guestName: 'អ៊ុំ សំណាង', amount: 2000000, currency: 'KHR', giftType: 'cash', side: 'groom', tableNumber: '1', note: 'ពូខាងកូនកំលោះ', daysAgo: 1 },
    { guestName: 'លី ម៉ារីណា', amount: 1000000, currency: 'KHR', giftType: 'cash', side: 'bride', tableNumber: '2', note: 'មាតាបិតាមិត្តភក្តិ', daysAgo: 1 },
    { guestName: 'ជា សុគន្ធ', amount: 300, currency: 'USD', giftType: 'gold', side: 'bride', tableNumber: '4', note: 'ខ្សែដៃមាស ១ជី (ប៉ាន់ស្មាន)', daysAgo: 1 },
    { guestName: 'គឹម ឡាន', amount: 400000, currency: 'KHR', giftType: 'cash', side: 'groom', tableNumber: '6', note: '', daysAgo: 1 },
    { guestName: 'ស៊ិន ចន្ថា', amount: 250, currency: 'USD', giftType: 'cash', side: 'bride', tableNumber: '4', note: 'មិត្តភក្តិគ្រួសារ', daysAgo: 1 },
    { guestName: 'ផាន់ ណារី', amount: 300000, currency: 'KHR', giftType: 'cash', side: 'bride', tableNumber: '8', note: 'មិត្តរួមការងារ', daysAgo: 1 },
    { guestName: 'នួន ចាន់ថា', amount: 150000, currency: 'KHR', giftType: 'item', side: 'guest', tableNumber: '7', note: 'ឈុតកែវយឺន', daysAgo: 1 },
    { guestName: 'កែវ ម៉ាលី', amount: 200000, currency: 'KHR', giftType: 'cash', side: 'bride', tableNumber: '8', note: '', daysAgo: 1 },
    { guestName: 'ហុង ស្រីពេជ្រ', amount: 800000, currency: 'KHR', giftType: 'cash', side: 'bride', tableNumber: '2', note: 'ម្តាយមិត្តភក្តិ', daysAgo: 1 },
    { guestName: 'ប៉ា វ៉ាន់នី', amount: 1500000, currency: 'KHR', giftType: 'gold', side: 'guest', tableNumber: '9', note: 'កងដៃមាស ១ជីកន្លះ (ប៉ាន់ស្មាន)', daysAgo: 1 },
    { guestName: 'រ៉ា សុភ័ក្ត្រ', amount: 75, currency: 'USD', giftType: 'cash', side: 'groom', tableNumber: '6', note: '', daysAgo: 1 },
    { guestName: 'ហួត មង្គល', amount: 600000, currency: 'KHR', giftType: 'cash', side: 'groom', tableNumber: '1', note: 'ញាតិខាងកូនកំលោះ', daysAgo: 1 },
    { guestName: 'ផន រិទ្ធី', amount: 180, currency: 'USD', giftType: 'cash', side: 'guest', tableNumber: '3', note: '', daysAgo: 1 },
    { guestName: 'ទ្រី ណារ៉ា', amount: 350000, currency: 'KHR', giftType: 'cash', side: 'groom', tableNumber: '6', note: 'មិត្តភក្តិថ្នាក់រៀន', daysAgo: 1 },

    // Today — wedding day
    { guestName: 'សុខ វណ្ណៈ', amount: 200, currency: 'USD', giftType: 'cash', side: 'groom', tableNumber: '1', note: 'មិត្តភក្តិជិតស្និទ្ធ', daysAgo: 0 },
    { guestName: 'ចាន់ ស្រីមាន', amount: 500000, currency: 'KHR', giftType: 'cash', side: 'bride', tableNumber: '2', note: 'មិត្តរួមការងារ', daysAgo: 0 },
    { guestName: 'ហេង សុភាព', amount: 100, currency: 'USD', giftType: 'cash', side: 'guest', tableNumber: '3', note: '', daysAgo: 0 },
    { guestName: 'គង់ រតនៈ', amount: 300, currency: 'USD', giftType: 'gold', side: 'groom', tableNumber: '1', note: 'ខ្សែដៃមាស ១ជី (ប៉ាន់ស្មាន)', daysAgo: 0 },
    { guestName: 'ម៉ៅ សីលា', amount: 80, currency: 'USD', giftType: 'cash', side: 'guest', tableNumber: '5', note: 'មិត្តរៀន', daysAgo: 0 },
    { guestName: 'ទូច ស្រីនី', amount: 60, currency: 'USD', giftType: 'cash', side: 'guest', tableNumber: '7', note: '', daysAgo: 0 },
    { guestName: 'មាស សុខេង', amount: 500, currency: 'USD', giftType: 'cash', side: 'guest', tableNumber: '9', note: 'អ្នកឧបត្ថម្ភ', daysAgo: 0 },
    { guestName: 'លឹម វណ្ណដា', amount: 120, currency: 'USD', giftType: 'cash', side: 'groom', tableNumber: '6', note: '', daysAgo: 0 },
    { guestName: 'សេង បញ្ញា', amount: 40, currency: 'USD', giftType: 'cash', side: 'guest', tableNumber: '5', note: 'និស្សិត', daysAgo: 0 },
    { guestName: 'យឹម សុជាតា', amount: 50000, currency: 'KHR', giftType: 'cash', side: 'guest', tableNumber: '10', note: '', daysAgo: 0 },
    { guestName: 'ជូ លីដា', amount: 100000, currency: 'KHR', giftType: 'item', side: 'bride', tableNumber: '8', note: 'កន្សែងប៉ាក់ឈ្មោះ', daysAgo: 0 },
    { guestName: 'ឡុង មាលា', amount: 250000, currency: 'KHR', giftType: 'cash', side: 'bride', tableNumber: '4', note: '', daysAgo: 0 },
    { guestName: 'វ៉ាត់ សុផល', amount: 20, currency: 'USD', giftType: 'cash', side: 'guest', tableNumber: '10', note: '', daysAgo: 0 },
    { guestName: 'កង ស្រីពៅ', amount: 1000, currency: 'USD', giftType: 'cash', side: 'bride', tableNumber: '9', note: 'អំណោយពីគ្រួសារមិត្តភក្តិ', daysAgo: 0 },
  ];

  const gifts = sampleGifts.map(({ daysAgo, ...gift }) => ({
    ...gift,
    receivedAt: shiftDateOnly(baseDate, -daysAgo),
  }));

  return { settings, gifts };
}
