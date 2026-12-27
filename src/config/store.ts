export const store = {
  name: 'Beauty On A Budget',
  location: 'Utawala, Eastern Bypass, Nairobi',
  primaryWhatsApp: '254721214075',
  primaryPhoneLabel: '0721 214 075',
  customerCareWhatsApp: '254704721562',
  customerCarePhoneLabel: '0704 721 562',
  email: 'hello@beautyonabudget.co.ke',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Beauty+On+A+Budget+Utawala+Eastern+Bypass+Nairobi',
  mapEmbedUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=36.9580%2C-1.3010%2C36.9920%2C-1.2590&layer=mapnik&marker=-1.2803%2C36.9750',
  instagramUrl: 'https://instagram.com',
  tiktokUrl: 'https://tiktok.com',
  shopHours: [
    'Mon–Sat: 8:30 AM – 8:00 PM',
    'Sun: 11:00 AM – 6:00 PM',
  ],
} as const;

export function createWhatsAppLink(message: string, phone: string = store.primaryWhatsApp) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
