// Configuración de Orejita Sexy — URLs de pago y API.
// Cambia estas URLs por las tuyas reales cuando tengas las llaves.
window.OREJITA_CONFIG = {
  // Endpoint donde corre el backend (Render). Usa '' para modo demo local.
  API_BASE: '',
  // Pasarelas de pago (URLs de checkout o llaves públicas)
  STRIPE_PUBLISHABLE: '',          // pk_live_... de Stripe
  PAYPAL_CLIENT_ID: '',            // cliente de PayPal
  // Datos bancarios para pago manual (transferencia)
  BANK: {
    banco: 'BanReservas',
    cuenta: '0000-0000-0000',
    titular: 'Orejita Sexy SRL',
    // Link de comprobante (WhatsApp o formulario)
    comprobante: 'https://wa.me/18095550000?text=Comprobante%20de%20pago%20Orejita%20Sexy'
  },
  ADMIN_PASSWORD: 'orejita2024'
};
