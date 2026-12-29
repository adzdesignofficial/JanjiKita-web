/** Small formatting helpers shared by every invitation template. */

export function formatDateLong(iso) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatTime(iso) {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}

/** External Google Maps directions link — no paid Maps API required. */
export function mapsDirectionsUrl(event) {
  const query = encodeURIComponent(
    event.mapsQuery || `${event.venue}, ${event.address}`,
  );
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/** WhatsApp Click-to-Chat link — no paid API required. */
export function whatsappUrl(whatsapp) {
  const text = encodeURIComponent(whatsapp.message || "Halo, saya ingin bertanya.");
  return `https://wa.me/${whatsapp.number}?text=${text}`;
}
