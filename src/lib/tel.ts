/** "(632) 8 843-1786" → "tel:+63288431786" (their numbers already start with the 63 country code). */
export const tel = (display: string) => 'tel:+' + display.replace(/\D/g, '');
