---
"@still-void/ui": patch
---

Campos de data e hora (`.sv-field` com `type` `date`, `time`, `datetime-local`, `month` ou `week`) ganham `min-width: 0` e `max-width: 100%`, e não estouram mais a grade ou a tela no Safari do iOS. No iOS, sai a aparência nativa e o valor alinha ao início como nos outros campos. É o workaround `field-date-time-width` do estomasystech, agora na lib.
