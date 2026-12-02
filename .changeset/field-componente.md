---
"@still-void/ui": minor
---

Componente novo `Field` (server-safe): rótulo, descrição, erro e indicador de obrigatório em volta de qualquer controle. Liga `htmlFor`/`id`, junta `aria-describedby` com os ids `<id>-description`/`<id>-error`, e repassa `aria-invalid` e `required` ao controle. Classes novas `.sv-form-field`, `.sv-label` e `.sv-label__required`; `fieldClasses` ganha `group`, `label` e `labelRequired`.
