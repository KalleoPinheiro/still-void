---
"@still-void/ui": patch
---

Manutenção:
- ESLint (`npm run lint`, com typescript-eslint, react-hooks e jsx-a11y) entra no CI.
- Correções que ele apontou: rótulos associados nas stories, `ToastProvider` com dependências completas no efeito que remove o toast mais antigo, e tipos no fallback `addListener` do `mediaQuery`.
- `devEngines` avisa quem desenvolve no repositório com Node < 22 (o `engines` do pacote publicado continua `>=18`).
- O texto do catálogo do Storybook não promete mais uma entrada "agnóstica de framework" que não existe desde a 2.0.
- As stories usam tokens de fonte em vez de `rem` literal.
