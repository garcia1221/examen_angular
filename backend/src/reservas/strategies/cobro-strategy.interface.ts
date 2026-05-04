// ============================================================
// CobroStrategy — Interfaz del patrón Strategy para cobro
// Define el contrato que deben implementar todas las estrategias.
// Cada sucursal puede tener una política diferente (configurable).
// Estrategias implementadas:
//   - SinGarantiaStrategy   → No requiere pago previo
//   - GarantiaTarjetaStrategy → Preautorización de tarjeta
// ============================================================

export interface CobroStrategy {
  // Nombre identificador de la estrategia (para logs y auditoría)
  readonly nombre: string;

  // Procesar el cobro/garantía antes de confirmar la reserva.
  // Recibe el ID de la reserva y el número de sillas.
  // Retorna true si el proceso fue exitoso, lanza excepción si falla.
  procesarCobro(reservaId: string, numSillas: number): Promise<boolean>;
}
