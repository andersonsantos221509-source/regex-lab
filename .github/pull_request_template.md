## Resumo

<!-- O que mudou e por quê. -->

## Checklist de review

- [ ] A mudança passa pelos critérios de aceite em `docs/quality-gates.md`
- [ ] Testes obrigatórios cobrem regex válida, regex inválida, flags, grupos, texto/padrão vazios e unicode
- [ ] Regex inválida é tratada sem crash e com mensagem clara
- [ ] `npm run lint` passou
- [ ] `npm run format:check` passou
- [ ] `npm test` passou
- [ ] O check `quality-gates` está verde no CI
- [ ] Não há push direto em `main`; a mudança entra só por PR
