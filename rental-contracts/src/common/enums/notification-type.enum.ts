export enum NotificationType {
  EMAIL = 'email',
  WHATSAPP = 'whatsapp',
  AMBOS = 'ambos',
}

export enum NotificationStatus {
  PENDIENTE = 'pendiente',
  ENVIADO = 'enviado',
  FALLIDO = 'fallido',
}

export enum AlertTrigger {
  PAGO_POR_VENCER = 'pago_por_vencer',
  PAGO_VENCIDO = 'pago_vencido',
  MORA_APLICADA = 'mora_aplicada',
  CONTRATO_POR_VENCER = 'contrato_por_vencer',
  CONTRATO_VENCIDO = 'contrato_vencido',
}
