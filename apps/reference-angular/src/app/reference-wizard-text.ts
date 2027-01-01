// The reference owner and the native wizard display the same step names.
const spanish: Readonly<Record<string, string>> = {
  'Team onboarding': 'Incorporación del equipo',
  Identity: 'Identidad',
  Team: 'Equipo',
  Review: 'Revisión',
  Previous: 'Anterior',
  Next: 'Siguiente',
  Complete: 'Completar',
  'Not visited': 'No visitado',
  Visited: 'Visitado',
  'Contains errors': 'Contiene errores',
  Completed: 'Completado',
  'Additional validation not yet available':
    'Validación adicional aún no disponible',
  'Additional validation in progress': 'Validación adicional en curso',
  'Additional validation failed': 'Falló la validación adicional',
};

export function wizardText(text: string, locale: string): string {
  return locale === 'es' && Object.hasOwn(spanish, text)
    ? spanish[text]!
    : text;
}
