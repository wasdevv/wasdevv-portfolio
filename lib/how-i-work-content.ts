import type { Case } from "@/components/case/case-page"

// /how-i-work: the engineering decisions behind the numbers on the homepage.
// Every figure here comes from the experience record; nothing is rounded up.

const en: Case = {
  label: "How I work",
  title: "Decisions, not adjectives",
  tagline: "Measure first, change the *smallest* thing that fixes it, prove it held.",
  lead:
    "The homepage lists results. This page shows the decisions behind them: what was broken, what I chose, what it cost, and how I knew it worked. Most of it comes from a multi-tenant tax SaaS used by 50+ municipalities.",
  meta: ["Ruby on Rails", "PostgreSQL", "AWS", "Production"],
  stack: ["PostgreSQL", "Sidekiq", "Redis", "Datadog", "RSpec", "AWS SQS", "EventBridge", "Athena", "Iceberg"],
  links: [
    { label: "Data platform case", href: "/data-platform" },
    { label: "How I cut Athena query cost by 57%", href: "/writing/athena-cost" },
  ],
  sections: [
    {
      id: "method",
      label: "01 · Method",
      title: "The same four steps, every time.",
      blocks: [
        {
          kind: "steps",
          items: [
            "Measure before touching anything: the execution plan, a Datadog trace, the real row count.",
            "Pick the smallest change that removes the cause, not the symptom.",
            "Prove it with a test that fails without the fix: wrong tenant, concurrent run, dead worker.",
            "Ship it with a way back: feature flag, staged rollout or a rollback that was actually tested.",
          ],
        },
      ],
    },
    {
      id: "decisions",
      label: "02 · Decisions",
      title: "Eight calls and *what they cost*.",
      intro: "Each one with the trade-off I accepted. A decision without a cost is a preference.",
      blocks: [
        {
          kind: "items",
          proofLabel: "Result",
          items: [
            {
              title: "Transactional outbox for an unstable government API",
              text:
                "The SINAL integration had to survive provider outages and workers dying mid-job. Events are written in the same PostgreSQL transaction as the data and published by Sidekiq, with retries, exponential backoff, a circuit breaker and idempotency keys. Cost: one more table and delivery that is eventual, not immediate.",
              proof: "100k records a month at 99.9% availability; no external failure loses or duplicates a record.",
            },
            {
              title: "Advisory lock instead of a smarter counter",
              text:
                "Duplicate document numbers appeared in production under concurrency. I replaced the unlocked counter with pg_advisory_xact_lock plus a uniqueness validation. Cost: issuing a number is now serialized, a short lock traded for correctness.",
              proof: "Duplicates stopped; the database, not the application, now guarantees it.",
            },
            {
              title: "Move a 1.77M-row export out of the request",
              text:
                "The export ran inside the request and took around 80 hours. It became a queued job: Sidekiq, PostgreSQL COPY and the file delivered through S3. Cost: the user gets the file later instead of waiting on the page.",
              proof: "About 80 hours down to 7 minutes, with no request blocked.",
            },
            {
              title: "An index designed from the execution plan",
              text:
                "A query over 14M+ rows took 12.7 s. Instead of adding indexes by guess, I read the plan and built one composite index in the order the filter actually uses. Cost: write overhead on one table.",
              proof: "12.7 s to 0.2 ms.",
            },
            {
              title: "Fix the swallowed error, then the leak",
              text:
                "A silently rescued exception was hiding a scope bug that exposed records across municipalities. I surfaced the error, fixed the tenant scope and added tests that prove another account or role is denied.",
              proof: "Closed exposure of 242k records; the page also went from 504 ms to 70 ms.",
            },
            {
              title: "Upgrade Rails in small, reversible steps",
              text:
                "Rails 4 to 7 on 300k+ lines, alone and without downtime. Later, 7 to 8.1 one minor version at a time with Ruby and gems, abandoned gems replaced and every flaky test fixed with its cause written down. Cost: more releases, each one boring.",
              proof: "No downtime; build time from 12 to 4 minutes; a tested rollback path on the 8.1 upgrade.",
            },
            {
              title: "Migrations that never block writes",
              text:
                "On tables with millions of rows: indexes built concurrently outside the DDL transaction, NOT NULL and foreign keys added only after cleaning the rows that violated them, and columns dropped only after checking who still read them.",
              proof: "Schema changes on tables with millions of rows without locking writes.",
            },
            {
              title: "Partition by how data is read, not by its id",
              text:
                "In the AWS lakehouse, tables are partitioned by the filters people actually use (days of due date), never by high-cardinality ids that create thousands of tiny partitions. Small files are compacted in controlled windows.",
              proof: "Bytes scanned −94.7% and query cost −57.3%. Full write-up linked above.",
            },
          ],
        },
      ],
    },
    {
      id: "shipping",
      label: "03 · Shipping",
      title: "Quality is a *habit*, not a phase.",
      blocks: [
        {
          kind: "stats",
          items: [
            { value: "35% → 85%", label: "test coverage on the Compras module, leading the team's testing effort" },
            { value: "−89%", label: "incidents after leading a product's test architecture, monitored in Datadog" },
            { value: "15+", label: "per-municipality customizations behind feature flags" },
            { value: "−59%", label: "support tickets on those, delivered 60% faster" },
          ],
        },
        {
          kind: "lists",
          groups: [
            {
              title: "In review",
              items: [
                "Clean Code and SOLID: service objects, query objects, Strategy and Adapter at the integration edges",
                "APIs documented in OpenAPI, decisions in ADRs",
                "Request specs, pagination, filters and consistent error codes agreed with the PO",
              ],
            },
            {
              title: "In production",
              items: [
                "Datadog APM traces watched for regressions; P95 78% lower on the SINAL serializers",
                "Role-based authorization with Pundit and an audit trail of who changed what and when",
                "LGPD requests handled; data anonymized for test environments",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "ai",
      label: "04 · AI",
      title: "Agents write drafts. *I* ship code.",
      blocks: [
        {
          kind: "text",
          text:
            "I use Claude Code every day and build tools for it: plugins that cut RSpec and RuboCop output by 70–97% of tokens and block destructive database commands until a human approves. Every line still gets read before deploy. Speed from the agent, judgment from me.",
        },
      ],
    },
  ],
}

const pt: Case = {
  label: "Como eu trabalho",
  title: "Decisões, não adjetivos",
  tagline: "Medir primeiro, mudar a *menor* coisa que resolve, provar que se manteve.",
  lead:
    "A home lista resultados. Esta página mostra as decisões por trás deles: o que estava quebrado, o que escolhi, quanto custou e como eu soube que funcionou. A maior parte vem de um SaaS tributário multi-tenant usado por mais de 50 prefeituras.",
  meta: ["Ruby on Rails", "PostgreSQL", "AWS", "Produção"],
  stack: en.stack,
  links: [
    { label: "Case da plataforma de dados", href: "/data-platform" },
    { label: "Como cortei 57% do custo do Athena", href: "/writing/athena-cost" },
  ],
  sections: [
    {
      id: "method",
      label: "01 · Método",
      title: "Os mesmos quatro passos, sempre.",
      blocks: [
        {
          kind: "steps",
          items: [
            "Medir antes de mexer: o plano de execução, um trace no Datadog, a contagem real de linhas.",
            "Escolher a menor mudança que remove a causa, não o sintoma.",
            "Provar com um teste que falha sem a correção: outra prefeitura, execução concorrente, worker morto.",
            "Subir com caminho de volta: feature flag, rollout em etapas ou um rollback testado de verdade.",
          ],
        },
      ],
    },
    {
      id: "decisions",
      label: "02 · Decisões",
      title: "Oito escolhas e *quanto custaram*.",
      intro: "Cada uma com o custo que aceitei. Decisão sem custo é preferência.",
      blocks: [
        {
          kind: "items",
          proofLabel: "Resultado",
          items: [
            {
              title: "Transactional outbox para uma API governamental instável",
              text:
                "A integração com a SINAL precisava sobreviver a quedas do provedor e a workers morrendo no meio do job. Os eventos são gravados na mesma transação do PostgreSQL que os dados e publicados pelo Sidekiq, com retry, backoff exponencial, circuit breaker e chaves de idempotência. Custo: mais uma tabela e entrega eventual, não imediata.",
              proof: "100 mil registros por mês com 99,9% de disponibilidade; nenhuma falha externa perde ou duplica registro.",
            },
            {
              title: "Advisory lock em vez de um contador mais esperto",
              text:
                "Números de documento duplicados apareceram em produção sob concorrência. Troquei o contador sem lock por pg_advisory_xact_lock e uma validação de unicidade. Custo: a emissão do número passa a ser serializada, um lock curto em troca de correção.",
              proof: "Os duplicados acabaram; agora quem garante é o banco, não a aplicação.",
            },
            {
              title: "Tirar uma exportação de 1,77 milhão de linhas da requisição",
              text:
                "A exportação rodava dentro da requisição e levava cerca de 80 horas. Virou um job em fila: Sidekiq, PostgreSQL COPY e o arquivo entregue pelo S3. Custo: o usuário recebe o arquivo depois, em vez de esperar na página.",
              proof: "De cerca de 80 horas para 7 minutos, sem bloquear requisições.",
            },
            {
              title: "Um índice desenhado a partir do plano de execução",
              text:
                "Uma consulta sobre mais de 14 milhões de linhas levava 12,7 s. Em vez de criar índices no chute, li o plano e montei um índice composto na ordem que o filtro realmente usa. Custo: overhead de escrita em uma tabela.",
              proof: "De 12,7 s para 0,2 ms.",
            },
            {
              title: "Corrigir o erro engolido, depois o vazamento",
              text:
                "Uma exceção resgatada em silêncio escondia um bug de escopo que expunha registros entre prefeituras. Fiz o erro aparecer, corrigi o escopo do tenant e escrevi testes que provam a negativa para outra conta ou papel.",
              proof: "Fechada a exposição de 242 mil registros; a página também caiu de 504 ms para 70 ms.",
            },
            {
              title: "Atualizar o Rails em passos pequenos e reversíveis",
              text:
                "Rails 4 para 7 em mais de 300 mil linhas, sozinho e sem indisponibilidade. Depois, 7 para 8.1 uma versão por vez, com Ruby e gems, gems abandonadas substituídas e cada teste instável corrigido com o motivo registrado. Custo: mais deploys, cada um sem emoção.",
              proof: "Sem indisponibilidade; build de 12 para 4 minutos; caminho de rollback testado na subida para o 8.1.",
            },
            {
              title: "Migrações que nunca bloqueiam escrita",
              text:
                "Em tabelas com milhões de linhas: índices criados de forma concorrente fora da transação de DDL, NOT NULL e chave estrangeira só depois de limpar os registros que violavam, e colunas removidas só depois de verificar quem ainda lia.",
              proof: "Mudanças de schema em tabelas com milhões de linhas sem travar a escrita.",
            },
            {
              title: "Particionar pelo jeito que o dado é lido, não pelo id",
              text:
                "No lakehouse na AWS, as tabelas são particionadas pelos filtros que as pessoas usam de verdade (dia de vencimento), nunca por ids de alta cardinalidade que criam milhares de partições minúsculas. Arquivos pequenos são compactados em janelas controladas.",
              proof: "Bytes escaneados −94,7% e custo de consulta −57,3%. O texto completo está no link acima.",
            },
          ],
        },
      ],
    },
    {
      id: "shipping",
      label: "03 · Entrega",
      title: "Qualidade é *hábito*, não fase.",
      blocks: [
        {
          kind: "stats",
          items: [
            { value: "35% → 85%", label: "cobertura de testes no módulo Compras, liderando a frente de testes do time" },
            { value: "−89%", label: "incidentes depois de liderar a arquitetura de testes de um produto, monitorado no Datadog" },
            { value: "15+", label: "personalizações por prefeitura atrás de feature flags" },
            { value: "−59%", label: "chamados nessas entregas, que saíram 60% mais rápido" },
          ],
        },
        {
          kind: "lists",
          groups: [
            {
              title: "Na revisão",
              items: [
                "Clean Code e SOLID: service objects, query objects, Strategy e Adapter nas bordas de integração",
                "APIs documentadas em OpenAPI, decisões em ADRs",
                "Request specs, paginação, filtros e códigos de erro consistentes combinados com o PO",
              ],
            },
            {
              title: "Em produção",
              items: [
                "Traces do Datadog APM acompanhados contra regressão; P95 78% menor nos serializadores da SINAL",
                "Autorização por papel com Pundit e trilha de auditoria de quem mudou o quê e quando",
                "Pedidos de LGPD atendidos; dados anonimizados para ambiente de teste",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "ai",
      label: "04 · IA",
      title: "O agente escreve o rascunho. *Eu* subo o código.",
      blocks: [
        {
          kind: "text",
          text:
            "Uso o Claude Code todos os dias e construo ferramentas para ele: plugins que cortam de 70% a 97% dos tokens da saída do RSpec e do RuboCop e bloqueiam comandos destrutivos no banco até um humano aprovar. Cada linha ainda é lida antes do deploy. Velocidade do agente, julgamento meu.",
        },
      ],
    },
  ],
}

export const howIWorkCase = { en, pt }
