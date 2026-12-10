import { http } from '../../../../shared/api/httpClient';

export async function registrarCalificacion(reservaId: number, estrellas: number, comentario: string) {
  const respuesta = await http.post('/calificaciones', { reservaId, estrellas, comentario });
  return respuesta.data;
}

export interface Opinion {
  idCalificacion: number;
  estrellas: number;
  comentario: string;
  fechaRegistro: string;
}

export async function obtenerPromedioBarbero(idBarbero: number): Promise<number> {
  const respuesta = await http.get<number>(`/calificaciones/promedio/${idBarbero}`);
  return respuesta.data;
}

export async function obtenerOpinionesBarbero(idBarbero: number): Promise<Opinion[]> {
  const respuesta = await http.get<Opinion[]>(`/calificaciones/opiniones/${idBarbero}`);
  return respuesta.data;
}