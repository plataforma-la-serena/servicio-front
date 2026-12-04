const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

export const hasWhatsappNumber = WHATSAPP_NUMBER.length > 0;

/** Número de atención personal para cuando el asistente no alcanza. */
export const HUMAN_WHATSAPP_NUMBER = "5492614703862";
export const HUMAN_WHATSAPP_LABEL = "+54 9 261 470-3862";

export function whatsappHref(message: string): string {
  if (!WHATSAPP_NUMBER) {
    return "#contacto";
  }

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function humanWhatsappHref(
  message = "Hola, quiero hablar con una persona sobre los departamentos en La Serena.",
): string {
  return `https://wa.me/${HUMAN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
