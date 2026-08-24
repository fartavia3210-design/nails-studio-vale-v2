import { type PostgrestError } from '@supabase/supabase-js';

export const getSupabaseErrorMessage = (error: PostgrestError | Error | null): string => {
  if (!error) return 'Error desconocido.';

  if ('code' in error) {
    const pgError = error;
    switch (pgError.code) {
      case '23505':
        return 'Ya existe un registro con esos datos.';
      case '23503':
        return 'No se puede completar la acción: hay registros relacionados.';
      case '42501':
        return 'No tienes permisos para esta acción.';
      case 'PGRST116':
        return 'El registro no fue encontrado.';
      default:
        return pgError.message ?? 'Error en la base de datos.';
    }
  }

  return error.message ?? 'Error inesperado.';
};