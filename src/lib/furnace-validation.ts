/**
 * Valida se o peso do lote de madeira é compatível com a capacidade do forno.
 * Mantém a regra única para uso tanto no cliente (modais) quanto no servidor (actions).
 */
export function validateFurnaceLotCapacity(
  furnaceCapacityKg: number | null | undefined,
  lotWeightKg: number | null | undefined
): { valid: boolean; message?: string } {
  const capacity = Number(furnaceCapacityKg ?? 0);
  const weight = Number(lotWeightKg ?? 0);

  if (capacity > 0 && weight > capacity) {
    const lotTonnes = (weight / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    const furnaceTonnes = (capacity / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    return {
      valid: false,
      message: `O lote selecionado (${lotTonnes}t / ${weight.toLocaleString("pt-BR")} kg) excede a capacidade máxima do forno (${furnaceTonnes}t / ${capacity.toLocaleString("pt-BR")} kg).`,
    };
  }

  return { valid: true };
}
