import { ValidationResult } from '../types';

export function normalizeValidation(res: ValidationResult | Promise<ValidationResult>): Promise<{ valid: boolean; errors: Record<string,string> }> {
  return Promise.resolve(res as any).then((r) => {
    if (typeof r === 'boolean') return { valid: r, errors: {} };
    if ('valid' in (r as any)) {
      const obj = r as { valid: boolean; errors?: Record<string,string> };
      return { valid: obj.valid, errors: obj.errors ?? {} };
    }
    // assume error map
    const errors = r as Record<string,string>;
    const valid = Object.keys(errors).length === 0;
    return { valid, errors };
  });
}
