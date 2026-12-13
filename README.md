# CuidaPet — Banco de dados

Estrutura funcional de banco de dados do CuidaPet usando **PostgreSQL + Supabase**.

Ela foi desenhada para substituir os dados de demonstração e o `localStorage` do protótipo por dados reais, compartilhados entre tutor, prestador e administração.

## O que já está incluído

- Perfis de tutor, prestador e admin ligados ao Supabase Auth
- Perfil público do prestador, serviços, preços, disponibilidade, datas bloqueadas e fotos
- Verificação de prestadores com documentos privados
- Pets e ficha de cuidados/saúde/emergência
- Reservas com vários pets, status, histórico e regras de transição
- Pagamentos em centavos, preparados para Pix, cartão e boleto
- Conversas e mensagens por reserva
- Diário de cuidados com fotos/vídeos
- Avaliações e cálculo automático da nota do prestador
- Favoritos
- Notificações internas automáticas
- Suporte com tickets e mensagens
- Row Level Security (RLS) em todas as tabelas
- Buckets do Supabase Storage
- Função transacional `create_booking(...)` para criar reserva calculando preço e taxa
- Views públicas seguras para catálogo de prestadores e serviços

## Estrutura

```text
supabase/
  migrations/
    20261213120000_initial_schema.sql
    20261213120100_functions_triggers_views.sql
    20261213120200_rls_policies.sql
    20261213120300_storage_buckets.sql
  seed.sql
lib/
  database.types.ts
queries/
  examples.sql
.env.example
```

## Como instalar no Supabase

### Opção 1 — Supabase CLI (recomendado)

1. Copie a pasta `supabase/` para a raiz do repositório `cuidapet`.
2. Instale e faça login na Supabase CLI.
3. Na raiz do projeto, conecte ao projeto criado no painel do Supabase:

```bash
supabase link --project-ref SEU_PROJECT_REF
supabase db push
```

4. Copie `.env.example` para `.env.local` e preencha com os dados do projeto:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

> A `SUPABASE_SERVICE_ROLE_KEY` é secreta. Use somente no servidor, nunca no navegador e nunca envie para o GitHub.

### Opção 2 — SQL Editor do Supabase

Execute os arquivos de `supabase/migrations/` **na ordem**, um por vez, no SQL Editor do projeto.

## Cadastro de usuários

Ao cadastrar pelo Supabase Auth, envie os metadados:

```ts
await supabase.auth.signUp({
  email,
  password,
  options: {
    data: {
      full_name: 'Nome da pessoa',
      role: 'tutor', // ou 'prestador'
      phone: '(85) 99999-9999',
    },
  },
})
```

Um trigger cria automaticamente o registro em `profiles`. Se o papel for `prestador`, também cria `provider_profiles`.

## Criar uma reserva

Use a função do banco para calcular unidades, subtotal e taxa de forma consistente:

```ts
const { data: bookingId, error } = await supabase.rpc('create_booking', {
  p_service_id: serviceId,
  p_start_at: '2026-12-20T08:00:00-03:00',
  p_end_at: '2026-12-22T18:00:00-03:00',
  p_pet_ids: [petId],
  p_notes: 'Toma suplemento pela manhã.',
  p_platform_fee_percent: 10,
})
```

A função verifica autenticação, serviço ativo, disponibilidade, datas bloqueadas, capacidade e propriedade dos pets.

## Consultar prestadores

```ts
const { data: providers } = await supabase
  .from('public_provider_catalog')
  .select('*')
  .eq('city', 'Fortaleza')
  .order('rating_average', { ascending: false })
```

```ts
const { data: services } = await supabase
  .from('public_provider_services')
  .select('*')
  .eq('category', 'hospedagem')
  .order('price_cents', { ascending: true })
```

## Regras importantes

- Dinheiro é salvo em **centavos**: R$ 95,00 = `9500`.
- Prestador só aparece publicamente quando `is_available = true` e `is_verified = true`.
- Usuário comum não consegue virar admin nem se autoverificar.
- Pagamentos só podem ser criados/alterados pelo backend com `service_role` ou por admin. Isso evita o cliente marcar o próprio pagamento como pago.
- Documentos de verificação e mídia do diário ficam em buckets privados.
- Arquivos devem ser enviados para `{user_id}/{nome-do-arquivo}` dentro do bucket.

## Próximo passo no app

Depois de aplicar as migrations, o próximo trabalho é conectar o Next.js ao Supabase:

1. Instalar `@supabase/supabase-js` e `@supabase/ssr`.
2. Trocar o login demonstrativo pelo Supabase Auth.
3. Substituir `lib/seed.ts` e `lib/store.ts` por consultas reais.
4. Criar telas de cadastro de prestador/serviços e aprovação no admin.
5. Integrar gateway de pagamento e webhook para atualizar `payments`.

## Observação sobre validação

As migrations foram aplicadas e testadas localmente em PostgreSQL, simulando os schemas `auth` e `storage` do Supabase. O teste cobriu cadastro de tutor/prestador, aprovação do prestador, serviço, pet, criação de reserva com cálculo de valores, conversa, histórico, notificação, confirmação, diário, conclusão, avaliação e atualização da nota/contadores. A aplicação final deve ser feita em um projeto Supabase de teste antes de produção.
