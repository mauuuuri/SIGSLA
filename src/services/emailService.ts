const RESEND_API_KEY = import.meta.env.VITE_RESEND_API_KEY

export const emailService = {
  async sendVerificationCode(email: string, code: string) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'SIGSLA <noreply@sigsla.com>',
          to: [email],
          subject: 'Código de Verificación - SIGSLA',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2563eb;">Código de Verificación</h2>
              <p>Has solicitado recuperar tu contraseña en SIGSLA.</p>
              <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                <h1 style="font-size: 32px; letter-spacing: 8px; color: #1f2937; margin: 0;">${code}</h1>
              </div>
              <p>Este código expira en 10 minutos.</p>
              <p style="color: #6b7280; font-size: 14px;">Si no solicitaste este código, ignora este email.</p>
            </div>
          `
        })
      })

      if (!response.ok) {
        throw new Error('Error al enviar email')
      }

      return await response.json()
    } catch (error) {
      console.error('Error enviando email:', error)
      throw error
    }
  },

  async sendIncidentAlert(email: string, incident: any) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'SIGSLA Alertas <alertas@sigsla.com>',
          to: [email],
          subject: `🚨 Incidente ${incident.severidad} - ${incident.servicio}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: ${incident.severidad === 'S1' ? '#EF4444' : '#F59E0B'};">Nuevo Incidente ${incident.severidad}</h2>
              <div style="background: #F9FAFB; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Servicio:</strong> ${incident.servicio}</p>
                <p><strong>Descripción:</strong> ${incident.descripcion}</p>
                <p><strong>Tiempo de Detección:</strong> ${new Date(incident.tiempo_deteccion).toLocaleString('es-PE')}</p>
              </div>
              <p>Accede al sistema para más detalles y seguimiento.</p>
            </div>
          `
        })
      })

      return await response.json()
    } catch (error) {
      console.error('Alert email error:', error)
      throw error
    }
  }
}