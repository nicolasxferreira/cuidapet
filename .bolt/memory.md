# Project memory

## Product intent & audience

- **CuidaPet**: app de hospedagem e cuidados para pets (Next.js).
- Público: tutores de pets que reservam hospedagem/cuidados; inclui fluxos de contas, reservas, pets, chat e diário.
- Experiência multIdispositivo desejada: dados devem acompanhar o usuário entre aparelhos.

## Brand personality & voice

- Tom em português, acolhedor e orientado ao tutor (linguagem simples, foco em confiança e cuidado com o animal).

## Visual design & UX direction

- Mobile-first (formato de app), com telas de carregamento, animações e mensagens de erro amigáveis consideradas prioridades de polimento.

## Decisions, constraints & rationale

- Banco real já estruturado no **Supabase** (tabelas: contas, reservas, pets, chat, diário); app atualmente roda com dados de demonstração persistidos no navegador (não reais).
- Refinamento priorizado: conectar app ao Supabase (autenticação por e-mail/senha + dados reais) antes de novos recursos. Trade-off aceito: dados de demo deixam de aparecer, a menos que sejam migrados.
- Alternativas menores mapeadas: polir UX (animações, loading, erros) ou adicionar notificações, avaliações de tutores e busca com filtros.
- Autenticação requerida; usar armazenamento seguro do Supabase — nunca guardar credenciais/tokens no código ou na memória.

## Open questions & assumptions

- Usuário ainda não confirmou por onde começar (proposta: Supabase primeiro).
- indefinido: migrar dados de demonstração existentes ou descartá-los ao ativar o banco real.