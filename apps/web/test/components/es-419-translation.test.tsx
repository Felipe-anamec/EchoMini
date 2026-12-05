import { describe, expect, it } from 'vitest';

import { translate, translateMutationError } from '@colanode/ui/contexts/translate';

describe('Latin American Spanish translations', () => {
  it('translates labels and validation messages while preserving English', () => {
    expect(translate('es-419', 'Create workspace')).toBe('Crear espacio de trabajo');
    expect(translate('es-419', 'Passwords don\'t match')).toBe('Las contraseñas no coinciden');
    expect(translate('en', 'Create workspace')).toBe('Create workspace');
  });

  it('keeps unknown text and special object keys unchanged', () => {
    expect(translate('es-419', 'Uncatalogued message')).toBe('Uncatalogued message');
    expect(translate('es-419', 'constructor')).toBe('constructor');
  });

  it('translates known mutation errors and preserves uncatalogued API details', () => {
    expect(translateMutationError('es-419', 'workspace_readonly', 'Read only')).toBe('El espacio de trabajo es de solo lectura.');
    expect(translateMutationError('en', 'workspace_readonly', 'Read only')).toBe('Read only');
    expect(translateMutationError('es-419', 'api_error', 'Custom server message')).toBe('Custom server message');
  });
});
