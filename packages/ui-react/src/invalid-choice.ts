export const MISSING_OPTION = "Selecione uma opção da lista.";

// The browser focuses the first invalid field whose event was not canceled, so
// the ones after this list are canceled too while the form is being checked.
export function holdFirstInvalid(field: HTMLSelectElement | HTMLInputElement) {
  const { form } = field;
  if (!form) return true;
  const first = Array.from(form.elements).find(
    (element) =>
      "validity" in element && !(element as HTMLInputElement).validity.valid,
  );
  if (first !== field) return false;
  const cancel = (event: Event) => event.preventDefault();
  form.addEventListener("invalid", cancel, true);
  setTimeout(() => form.removeEventListener("invalid", cancel, true));
  return true;
}
