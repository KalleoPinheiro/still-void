---
"@still-void/ui": minor
---

Componente novo `Combobox` (`@still-void/ui/react/client`): campo de busca com lista de opções assíncrona (padrão ARIA 1.2 combobox + listbox). `onSearch(term, { signal })` roda depois de `debounceMs` (padrão 250) quando o termo tem `minLength` caracteres (padrão 1); a busca anterior é abortada pelo `signal`. Estados de dica, carregando, vazio e erro numa região `aria-live` (textos traduzíveis por `labels`, padrões em `defaultComboboxLabels`), teclado ↓/↑/Enter/Escape, opções desabilitadas, modo controlado (`value`) ou não (`defaultValue`) e `name` para enviar o `value` escolhido num `<input type="hidden">`. Atende o caso do seletor de paciente do estomasystech, em que `Select`/`NativeSelect` exigiam a lista inteira.
