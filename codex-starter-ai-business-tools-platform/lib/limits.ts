export const FREE_DAILY_DIAGNOSIS_LIMIT = 1;
export const FREE_INPUT_CHAR_LIMIT = 800;

export function countFormDataCharacters(formData: Record<string, string | string[]>) {
  return Object.values(formData).reduce((total, value) => {
    if (Array.isArray(value)) return total + value.join("").length;
    return total + value.length;
  }, 0);
}
