const MAX_FILE_SIZE_MB = 2;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];

export interface ValidationResult {
  isValid: boolean;
  errorMsg: string | null;
}

/**
 * Valida que un archivo sea una imagen permitida y no exceda el tamaño máximo
 */
export function validateImageFile(file: File | null | undefined): ValidationResult {
  if (!file) {
    return { isValid: false, errorMsg: 'No se seleccionó ningún archivo.' };
  }

  if (!ALLOWED_FORMATS.includes(file.type)) {
    return { 
      isValid: false, 
      errorMsg: `Formato inválido. Solo se permite JPG, PNG o WEBP. Formato subido: ${file.type}` 
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { 
      isValid: false, 
      errorMsg: `La imagen pesa ${(file.size / 1024 / 1024).toFixed(2)}MB. El máximo es ${MAX_FILE_SIZE_MB}MB.` 
    };
  }

  return { isValid: true, errorMsg: null };
}