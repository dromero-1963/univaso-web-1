# Analítica de RCU Taller

El aviso se abre en la primera visita y recuerda la decisión durante 90 días en el navegador. Las elecciones antiguas sin fecha requieren confirmación. Si el almacenamiento está bloqueado, el aviso vuelve a aparecer al recargar.

Al aceptar, el sitio carga una sola integración. Con `GA4_ID` válido usa GA4 directamente y omite Tag Manager. Sin ese ID usa el contenedor `GTM-TB3VQQSF`. En este último caso hay que publicar dentro del contenedor la etiqueta de Google para el flujo de GA4 y configurar los eventos personalizados de la lista inferior con sus parámetros de capa de datos. Verificá que el contenedor solo active analítica. Para evitar configurar eventos en GTM, seguí estos pasos.

1. Creá una propiedad gratuita de Google Analytics 4 para RCU Taller, zona horaria Montevideo. Agregá un flujo web con la URL publicada y copiá el ID de medición que comienza por `G-`.
2. En el repositorio del sitio, abrí Settings → Secrets and variables → Actions → Variables. Creá la **variable de repositorio** `GA4_ID` con ese ID público. No uses una clave privada. Ejecutá el workflow de Pages desde Actions o publicá los cambios en main.
3. En Administrar → Eventos de GA4 creá o marcá `contact_click` como evento clave. En Definiciones personalizadas agregá dos dimensiones de evento para `channel` y `placement`. Se recomienda desactivar la medición automática de clics salientes y de cambios del historial para evitar informes duplicados. No vincules Google Ads ni envíes identificadores personales en las URL.
4. En una ventana privada, verificá en la pestaña Red que al rechazar no se cargue gtag. Volvé a «Privacidad y cookies», aceptá, probá los enlaces y revisá Tiempo real en GA4. Al revocar se borran las cookies de analítica del sitio y la página se recarga. El mapa de Google preexistente es independiente.

## Leer los resultados

En Adquisición → Adquisición de tráfico, elegí el grupo de canales de la sesión. Compará sesiones, usuarios y tasa de evento clave de sesión para `contact_click`. Una sesión con tres clics cuenta una sola vez en esa tasa. Usá la fuente y el medio de la sesión para distinguir buscadores, referencias y redes. Para un enlace en la biografía de Instagram agregá `?utm_source=instagram&utm_medium=social&utm_campaign=perfil` a la URL pública.

En Exploraciones, filtrá por nombre de evento. `contact_click` lleva `channel` (whatsapp, phone, email) y `placement` (header, footer, contact, quote). `instagram_click` y `directions_click` indican salidas al perfil y al mapa. `gallery_open` corresponde a una foto abierta y `quote_view` a la aparición de la tarjeta.

Los usuarios son estimaciones limitadas por el consentimiento y los bloqueadores. GA4 no entrega una lista de IP. Compará los clics con las consultas efectivamente recibidas que anotás por mes en el taller. Las consultas pueden proceder de otras vías y no hay vinculación individual.

Para desactivar la medición, eliminá la variable y el atributo `data-gtm` del HTML y volvé a publicar. Para probar la integración local ejecutá `node --test tests/analytics.test.cjs`.
