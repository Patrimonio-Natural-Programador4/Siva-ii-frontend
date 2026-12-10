import { AporteEi } from './aportes-ei';
import { AporteFpn } from './fuentes';

export interface EjecucionAporte {
  adquisition_id: number;
  valores: { implementer_id: number; value: number | null }[];
}

export interface EntidadEjecutora {
  id: number;
  nombre: string;
}

export function entidadesEjecutoras(entidades: AporteEi[]): EntidadEjecutora[] {
  return [
    { id: 96, nombre: 'FPN' },
    ...entidades
      .filter(entidad => entidad.implementer_id !== 96)
      .map(entidad => ({
        id: entidad.implementer_id,
        nombre: entidad.acronym || entidad.name,
      })),
  ];
}

export function errorEjecucion(
  fuentes: AporteFpn[],
  entidades: AporteEi[],
  ejecucion: EjecucionAporte[]
): string | null {
  const ids = new Set(fuentes.map(fuente => fuente.adquisition_id));
  if (
    ids.size !== fuentes.length ||
    ejecucion.length !== fuentes.length ||
    new Set(ejecucion.map(fila => fila.adquisition_id)).size !== ejecucion.length
  ) {
    return 'Debe distribuir cada aporte FPN una sola vez.';
  }
  const permitidas = new Set(entidadesEjecutoras(entidades).map(entidad => entidad.id));
  for (const fila of ejecucion) {
    const fuente = fuentes.find(item => item.adquisition_id === fila.adquisition_id);
    if (
      !fuente ||
      new Set(fila.valores.map(valor => valor.implementer_id)).size !== fila.valores.length ||
      fila.valores.some(valor => !permitidas.has(valor.implementer_id))
    ) {
      return 'La ejecución contiene aportes o entidades que ya no están seleccionados.';
    }
    if (
      fila.valores.some(
        valor => !Number.isSafeInteger(valor.value) || valor.value === null || valor.value < 0
      )
    ) {
      return 'Ingrese valores enteros mayores o iguales a cero, dentro del rango permitido.';
    }
    const suma = fila.valores.reduce((total, valor) => total + (valor.value ?? 0), 0);
    if (!Number.isSafeInteger(suma) || suma !== fuente.complementary_value) {
      return `La ejecución de la adquisición ${fuente.adquisition_id} debe ser igual a su aporte FPN.`;
    }
  }
  return null;
}
