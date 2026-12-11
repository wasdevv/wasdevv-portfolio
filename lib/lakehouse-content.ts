// /data-platform: the AWS data lakehouse case study (EN and PT).

import type { Case } from "@/components/case/case-page"

const diagram = `ERP · PostgreSQL / MySQL ──→ Airflow (MWAA) ──────────────┐
CRM · APIs · events ──────→ EventBridge ─→ λ ─→ DynamoDB    │
CSV / JSON over SFTP ─────→ SQS (+ DLQ) ─→ Step Functions ──┤
                                                            ▼
                                          AWS Glue · PySpark
                                                 │
          S3 ┌───────────┬─── quality checks ───┬───────────┐
             │  Bronze   │ ──→   Silver   ──→   │   Gold    │
             │  raw      │      Iceberg         │  Iceberg  │
             └───────────┴──────────┬───────────┴───────────┘
                                    ▼
                    Glue Data Catalog ─→ Athena ─→ BI · NL-to-SQL

CloudWatch · IAM / KMS / Secrets Manager · Terraform / CloudFormation`

const layout = `s3://data-platform/
  bronze/  source=erp/entity=customers/ingestion_date=YYYY-MM-DD/
  silver/  domain=finance/table=receivables/
  gold/    domain=finance/table=collections_summary/`

const ddl = `CREATE TABLE finance.receivables (
  receivable_id STRING,
  customer_id   STRING,
  amount        DECIMAL(18,2),
  status        STRING,
  due_date      DATE,
  updated_at    TIMESTAMP
)
USING iceberg
PARTITIONED BY (days(due_date));`

const dag = `check_source → extract_incremental → write_bronze → validate_payload
  → run_glue_transformation → run_data_quality → merge_iceberg
  → publish_gold → notify_completion`

const en: Case = {
  label: "// Data engineering · AWS",
  title: "Enterprise Data Lakehouse",
  tagline: "One AWS platform for data that came from *everywhere*.",
  lead: "A centralized data platform on AWS consolidating ERP, relational databases, CRM, external APIs and SFTP file drops into one governed lakehouse: S3, AWS Glue with PySpark, Apache Iceberg, Airflow on MWAA and Athena.",
  links: [
    { label: "How I cut Athena query cost by 57%", href: "/writing/athena-cost" },
    { label: "How I work", href: "/how-i-work" },
  ],
  meta: ["Client project · contract", "Data engineering", "AWS", "S3 · Glue · Iceberg · Athena"],
  stack: [
    "Amazon S3",
    "AWS Glue",
    "PySpark",
    "Apache Iceberg",
    "Airflow (MWAA)",
    "Athena",
    "Step Functions",
    "EventBridge",
    "SQS",
    "Lambda",
    "DynamoDB",
    "CloudWatch",
    "Secrets Manager",
    "Terraform",
    "CloudFormation",
    "Python",
  ],
  sections: [
    {
      id: "problem",
      label: "01 · Problem",
      title: "Every source had its own schema, schedule and idea of quality.",
      intro:
        "Operational and financial data had to feed management reports, historical analysis and data products for several teams. Analytical queries were competing with the operational databases, and inconsistent business definitions made reconciliation hard.",
      blocks: [
        {
          kind: "items",
          items: [
            { title: "Fragmentation", text: "Each integration had its own extraction and transformation mechanism." },
            { title: "Low predictability", text: "A failure in an intermediate step meant manual intervention and long reprocessing." },
            { title: "Expensive analytics", text: "Queries walked large volumes of files with no partitioning or layout behind them." },
            { title: "Little governance", text: "No consistent view of lineage, quality, schema or ownership per dataset." },
          ],
        },
        {
          kind: "lists",
          groups: [
            {
              title: "Requirements",
              items: [
                "Batch, incremental and event-driven ingestion",
                "Safe, idempotent reprocessing",
                "SQL over the lake with no dedicated infrastructure",
                "Fewer bytes scanned and lower query cost",
                "Schema evolution without full rebuilds",
                "Access control, encryption and per-environment separation",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "results",
      label: "02 · Results",
      title: "More data, sooner, for less.",
      intro: "Measured before and after the platform, on the same workloads.",
      blocks: [
        {
          kind: "stats",
          items: [
            { value: "2.4 TB", label: "processed a day, up from 650 GB (3.7×)" },
            { value: "48 min", label: "for data to be available, down from 6 h 20" },
            { value: "−94.7%", label: "bytes scanned in critical Athena queries" },
            { value: "−57.3%", label: "monthly analytics query cost" },
          ],
        },
        {
          kind: "compare",
          head: ["Metric", "Before", "After"],
          rows: [
            { topic: "Daily volume processed", before: "650 GB", after: "2.4 TB" },
            { topic: "Time to data availability", before: "6 h 20", after: "48 min" },
            { topic: "Critical pipeline", before: "94 min", after: "21 min" },
            { topic: "Bytes scanned, critical queries", before: "1.8 TB", after: "95 GB" },
            { topic: "Monthly analytics query cost", before: "US$ 18,500", after: "US$ 7,900" },
            { topic: "Runs finished within SLA", before: "96.1%", after: "99.7%" },
            { topic: "Mean time to recover from failure", before: "72 min", after: "14 min" },
            { topic: "Orchestrated data processes", before: "45", after: "180+" },
            { topic: "Catalogued analytical tables", before: "120", after: "460+" },
          ],
        },
        {
          kind: "note",
          title: "Where the savings came from",
          text: "US$ 10,600 a month (about US$ 127,200 a year) in Athena query cost, mostly from Parquet, partitions aligned with real filters, column projection and compaction. Compaction alone cut small files by 68% on the priority datasets and read time by 41% on selected queries.",
        },
      ],
    },
    {
      id: "architecture",
      label: "03 · Architecture",
      title: "Sources, ingestion, processing, storage, consumption.",
      intro: "Five blocks with clear boundaries, and security, observability and infrastructure as code across all of them.",
      blocks: [
        { kind: "code", label: "Data flow", text: diagram },
        {
          kind: "items",
          items: [
            { title: "Bronze", text: "The raw payload as received, with ingestion metadata and an audit trail. Any transformation can be rebuilt without extracting from the source again." },
            { title: "Silver", text: "Typed, deduplicated, standardized and validated Iceberg tables. Shared rules run here, once." },
            { title: "Gold", text: "Business-oriented data products that answer real questions, so dashboards stop repeating rules." },
          ],
        },
        { kind: "code", label: "S3 layout", text: layout },
      ],
    },
    {
      id: "ingestion",
      label: "04 · Ingestion",
      title: "Built on the assumption that failures and duplicates happen.",
      intro:
        "Python extraction with incremental strategies, schema validation, checkpoints and idempotent processing. Each run records its source, batch id, watermark, extracted and persisted counts, checksum and status.",
      blocks: [
        {
          kind: "steps",
          label: "A file arrives",
          items: [
            "The file is identified by its checksum.",
            "The arrival event starts the workflow.",
            "Its state is looked up in DynamoDB.",
            "If the batch is already done, no effect is repeated.",
            "If it is new, the content is kept in Bronze.",
            "Glue transforms and validates it.",
            "The Iceberg table is updated.",
            "The status is persisted and a completion event is published.",
          ],
        },
        {
          kind: "items",
          items: [
            { title: "Incremental, not full refresh", text: "Wherever the source has a reliable update column, timestamp or change capture, only what changed is read." },
            { title: "Arrival decoupled from processing", text: "EventBridge and SQS absorb bursts; messages that exhaust their retries land in a DLQ for analysis and replay." },
          ],
        },
      ],
    },
    {
      id: "iceberg",
      label: "05 · Apache Iceberg",
      title: "Why Iceberg, and not just partitioned Parquet.",
      intro: "ACID transactions, snapshot isolation, schema evolution and controlled table maintenance, which plain files do not give you.",
      blocks: [
        { kind: "code", label: "Partitioned by how it is queried", text: ddl },
        {
          kind: "items",
          items: [
            { title: "Partitioning from real filters", text: "Partitions follow query patterns and data distribution, never high-cardinality ids like customer_id, which would explode into tiny partitions." },
            { title: "Small-file compaction", text: "Frequent ingestion creates thousands of small files. Tables are measured, compacted in controlled windows, old snapshots expired and orphan files removed only after a safety check." },
            { title: "Schema evolution as a contract", text: "Compatible changes such as new optional columns go through validation and publish. Breaking changes need consumer review, versioning and a migration plan." },
          ],
        },
      ],
    },
    {
      id: "orchestration",
      label: "06 · Orchestration",
      title: "Airflow for pipelines, Step Functions for events.",
      intro: "The orchestrator follows the kind of workflow, not the other way round.",
      blocks: [
        { kind: "code", label: "A typical DAG", text: dag },
        {
          kind: "items",
          items: [
            { title: "Airflow on MWAA", text: "Pipelines with dependencies, schedules and backfills. Small, idempotent, observable tasks, with timeouts, retries, pools and concurrency limits that protect the source systems." },
            { title: "Step Functions", text: "Serverless, event-driven flows where explicit states and branches make failure handling clear." },
            { title: "DynamoDB", text: "Idempotency keys, execution state and checkpoints, so a retry never produces a duplicate effect." },
          ],
        },
      ],
    },
    {
      id: "governance",
      label: "07 · Quality and governance",
      title: "Quality is part of the pipeline, not a manual step afterwards.",
      blocks: [
        {
          kind: "lists",
          groups: [
            {
              title: "Checks",
              items: [
                "Required fields and business-key uniqueness",
                "Domain and value-range validation",
                "Duplicate detection and referential integrity",
                "Source vs. destination counts",
                "Dataset freshness",
                "Unexpected schema changes",
                "Rejected-record rate",
              ],
            },
            {
              title: "Security",
              items: [
                "Least-privilege IAM, roles split per service and environment",
                "Secrets Manager for credentials",
                "KMS at rest, TLS in transit",
                "Public access blocked on every bucket",
                "Retention and classification policies, with LGPD in mind",
              ],
            },
          ],
        },
        { kind: "note", title: "Quarantine", text: "Invalid records go to quarantine with their reason, source, batch and timestamp, instead of disappearing or breaking the run." },
      ],
    },
    {
      id: "operations",
      label: "08 · Observability and FinOps",
      title: "Cost is a consequence of how the data is laid out.",
      intro: "CloudWatch centralizes logs, metrics and alarms. Alerts fire only on actionable situations: a pipeline out of SLA, a stale critical dataset, a rising rejection rate, a growing DLQ or abnormal Athena usage.",
      blocks: [
        {
          kind: "table",
          head: ["Dimension", "What is tracked"],
          rows: [
            ["Pipeline", "Duration per DAG and task"],
            ["Reliability", "Success rate, failures and retries"],
            ["Messaging", "Backlog, message age and DLQ size"],
            ["Lakehouse", "File count and average file size"],
            ["Athena", "Query duration and bytes scanned"],
            ["Freshness", "Delay between source update and publication"],
            ["FinOps", "Cost per service, domain and workload"],
          ],
        },
        {
          kind: "lists",
          groups: [
            {
              title: "Fewer bytes scanned in Athena",
              items: [
                "Columnar Parquet with proper compression",
                "Partitions aligned with the real filters",
                "Explicit columns, no SELECT * on large tables",
                "Small-file compaction",
                "Workgroups per domain, with scan limits where it makes sense",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "decisions",
      label: "09 · Decisions",
      title: "Every choice came with a cost, written down.",
      blocks: [
        {
          kind: "table",
          head: ["Decision", "Why", "Trade-off"],
          rows: [
            ["S3 as central storage", "Scale, storage decoupled from compute", "Needs governance of layout, lifecycle and permissions"],
            ["Apache Iceberg", "Snapshots, schema evolution, transactions", "Metadata and file maintenance"],
            ["Airflow on MWAA", "Dependencies, schedules, backfills", "Environment sizing and operation"],
            ["Step Functions", "State-based serverless workflows", "Complex flows need design discipline"],
            ["SQS", "Decoupling and burst absorption", "Requires idempotency and DLQ handling"],
            ["DynamoDB", "Low-latency managed state", "Keys must be modelled right"],
            ["Athena", "Serverless SQL on the lake", "Cost follows bytes scanned"],
          ],
        },
      ],
    },
    {
      id: "incidents",
      label: "10 · Incidents",
      title: "Three problems, and what each one taught.",
      blocks: [
        {
          kind: "items",
          items: [
            {
              title: "Small-file explosion",
              text: "Query planning and reads slowed down on tables with frequent ingestion. Fixed with selective compaction in controlled windows, a review of ingestion frequency and monitoring of average file size.",
              proof: "Optimizing processing is not enough: the physical layout drives analytical cost.",
            },
            {
              title: "Duplicate reprocessing",
              text: "A repeated event triggered the same flow again: one integration step had no consistent idempotency key. Fixed with a deterministic batch id, persisted state and a check before any write.",
              proof: "Retries are normal in distributed systems; idempotency has to be designed in from the start.",
            },
            {
              title: "Athena reading far too much",
              text: "Recurring queries scanned much more than needed: filters not aligned with partitions, too many columns, small files. Fixed with a new partition model, Parquet, column projection and compaction.",
              proof: "Query cost comes from how data is designed and consumed, not just from the tool.",
            },
          ],
          proofLabel: "Lesson",
        },
      ],
    },
  ],
}

const pt: Case = {
  ...en,
  label: "// Engenharia de dados · AWS",
  tagline: "Uma plataforma na AWS para dados que vinham de *todo lugar*.",
  lead: "Uma plataforma de dados centralizada na AWS consolidando ERP, bancos relacionais, CRM, APIs externas e arquivos via SFTP num único lakehouse governado: S3, AWS Glue com PySpark, Apache Iceberg, Airflow no MWAA e Athena.",
  links: [
    { label: "Como cortei 57% do custo do Athena", href: "/writing/athena-cost" },
    { label: "Como eu trabalho", href: "/how-i-work" },
  ],
  meta: ["Projeto para cliente · PJ", "Engenharia de dados", "AWS", "S3 · Glue · Iceberg · Athena"],
  sections: [
    {
      id: "problem",
      label: "01 · Problema",
      title: "Cada fonte tinha seu schema, sua frequência e sua ideia de qualidade.",
      intro:
        "Dados operacionais e financeiros precisavam alimentar relatórios gerenciais, análises históricas e produtos de dados de várias áreas. As consultas analíticas disputavam recursos com os bancos operacionais, e definições de negócio inconsistentes dificultavam a conciliação.",
      blocks: [
        {
          kind: "items",
          items: [
            { title: "Fragmentação", text: "Cada integração tinha seu próprio mecanismo de extração e transformação." },
            { title: "Baixa previsibilidade", text: "Uma falha numa etapa intermediária exigia intervenção manual e reprocessamentos longos." },
            { title: "Análise cara", text: "As consultas percorriam grandes volumes de arquivos sem particionamento nem organização." },
            { title: "Pouca governança", text: "Sem visão consistente de linhagem, qualidade, schema e responsável por dataset." },
          ],
        },
        {
          kind: "lists",
          groups: [
            {
              title: "Requisitos",
              items: [
                "Ingestão batch, incremental e orientada a eventos",
                "Reprocessamento seguro e idempotente",
                "SQL sobre o lake sem infraestrutura dedicada",
                "Menos bytes escaneados e menor custo de consulta",
                "Evolução de schema sem reconstrução completa",
                "Controle de acesso, criptografia e segregação por ambiente",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "results",
      label: "02 · Resultados",
      title: "Mais dados, mais cedo, por menos.",
      intro: "Medido antes e depois da plataforma, nas mesmas cargas.",
      blocks: [
        {
          kind: "stats",
          items: [
            { value: "2,4 TB", label: "processados por dia, contra 650 GB (3,7×)" },
            { value: "48 min", label: "para o dado ficar disponível, contra 6h20" },
            { value: "−94,7%", label: "de bytes escaneados nas consultas críticas do Athena" },
            { value: "−57,3%", label: "no custo mensal das consultas analíticas" },
          ],
        },
        {
          kind: "compare",
          head: ["Indicador", "Antes", "Depois"],
          rows: [
            { topic: "Volume diário processado", before: "650 GB", after: "2,4 TB" },
            { topic: "Tempo até o dado ficar disponível", before: "6h20", after: "48 min" },
            { topic: "Pipeline crítico", before: "94 min", after: "21 min" },
            { topic: "Bytes escaneados, consultas críticas", before: "1,8 TB", after: "95 GB" },
            { topic: "Custo mensal das consultas analíticas", before: "US$ 18.500", after: "US$ 7.900" },
            { topic: "Execuções dentro do SLA", before: "96,1%", after: "99,7%" },
            { topic: "Tempo médio de recuperação de falhas", before: "72 min", after: "14 min" },
            { topic: "Processos de dados orquestrados", before: "45", after: "180+" },
            { topic: "Tabelas analíticas catalogadas", before: "120", after: "460+" },
          ],
        },
        {
          kind: "note",
          title: "De onde veio a economia",
          text: "US$ 10.600 por mês (cerca de US$ 127.200 por ano) no custo de consultas do Athena, principalmente com Parquet, partições alinhadas aos filtros reais, projeção de colunas e compactação. Só a compactação reduziu em 68% os arquivos pequenos nos datasets prioritários e em 41% o tempo de leitura de consultas selecionadas.",
        },
      ],
    },
    {
      id: "architecture",
      label: "03 · Arquitetura",
      title: "Fontes, ingestão, processamento, armazenamento, consumo.",
      intro: "Cinco blocos com fronteiras claras, e segurança, observabilidade e infraestrutura como código atravessando todos.",
      blocks: [
        { kind: "code", label: "Fluxo dos dados", text: diagram },
        {
          kind: "items",
          items: [
            { title: "Bronze", text: "O payload bruto como chegou, com metadados de ingestão e trilha de auditoria. Qualquer transformação pode ser refeita sem extrair da origem de novo." },
            { title: "Silver", text: "Tabelas Iceberg tipadas, deduplicadas, padronizadas e validadas. As regras comuns rodam aqui, uma vez." },
            { title: "Gold", text: "Produtos de dados orientados ao negócio, que respondem perguntas reais, para os dashboards pararem de repetir regras." },
          ],
        },
        { kind: "code", label: "Layout no S3", text: layout },
      ],
    },
    {
      id: "ingestion",
      label: "04 · Ingestão",
      title: "Desenhada assumindo que falhas e duplicidades acontecem.",
      intro:
        "Extração em Python com estratégias incrementais, validação de schema, checkpoints e processamento idempotente. Cada execução registra origem, id do lote, watermark, contagens extraídas e persistidas, checksum e status.",
      blocks: [
        {
          kind: "steps",
          label: "Um arquivo chega",
          items: [
            "O arquivo é identificado pelo checksum.",
            "O evento de chegada inicia o workflow.",
            "O estado é consultado no DynamoDB.",
            "Se o lote já foi concluído, nenhum efeito se repete.",
            "Se é novo, o conteúdo é preservado na Bronze.",
            "O Glue transforma e valida.",
            "A tabela Iceberg é atualizada.",
            "O status é persistido e o evento de conclusão é publicado.",
          ],
        },
        {
          kind: "items",
          items: [
            { title: "Incremental, não full refresh", text: "Sempre que a fonte tem coluna de atualização, timestamp ou captura de mudanças confiável, só o que mudou é lido." },
            { title: "Chegada desacoplada do processamento", text: "EventBridge e SQS absorvem picos; mensagens que esgotam as tentativas vão para uma DLQ para análise e replay." },
          ],
        },
      ],
    },
    {
      id: "iceberg",
      label: "05 · Apache Iceberg",
      title: "Por que Iceberg, e não só Parquet particionado.",
      intro: "Transações ACID, isolamento por snapshot, evolução de schema e manutenção controlada das tabelas, que arquivos soltos não dão.",
      blocks: [
        { kind: "code", label: "Particionada pelo jeito que é consultada", text: ddl },
        {
          kind: "items",
          items: [
            { title: "Partição a partir dos filtros reais", text: "As partições seguem os padrões de consulta e a distribuição dos dados, nunca ids de alta cardinalidade como customer_id, que explodiriam em partições minúsculas." },
            { title: "Compactação de small files", text: "Ingestão frequente gera milhares de arquivos pequenos. As tabelas são medidas, compactadas em janelas controladas, snapshots antigos expirados e arquivos órfãos removidos só depois de uma validação de segurança." },
            { title: "Evolução de schema como contrato", text: "Mudanças compatíveis, como colunas opcionais novas, passam por validação e publicação. Mudanças incompatíveis exigem revisão dos consumidores, versionamento e plano de migração." },
          ],
        },
      ],
    },
    {
      id: "orchestration",
      label: "06 · Orquestração",
      title: "Airflow para pipelines, Step Functions para eventos.",
      intro: "O orquestrador segue o tipo de workflow, e não o contrário.",
      blocks: [
        { kind: "code", label: "Uma DAG típica", text: dag },
        {
          kind: "items",
          items: [
            { title: "Airflow no MWAA", text: "Pipelines com dependências, agendamento e backfills. Tasks pequenas, idempotentes e observáveis, com timeouts, retries, pools e limites de concorrência que protegem os sistemas de origem." },
            { title: "Step Functions", text: "Fluxos serverless orientados a eventos, em que estados e ramificações explícitos deixam o tratamento de falhas claro." },
            { title: "DynamoDB", text: "Chaves de idempotência, estado de execução e checkpoints, para um retry nunca produzir efeito duplicado." },
          ],
        },
      ],
    },
    {
      id: "governance",
      label: "07 · Qualidade e governança",
      title: "Qualidade faz parte do pipeline, não é uma etapa manual depois.",
      blocks: [
        {
          kind: "lists",
          groups: [
            {
              title: "Checks",
              items: [
                "Campos obrigatórios e unicidade da chave de negócio",
                "Validação de domínio e faixa de valores",
                "Detecção de duplicidade e integridade referencial",
                "Contagem na origem vs. no destino",
                "Freshness dos datasets",
                "Mudanças inesperadas de schema",
                "Taxa de registros rejeitados",
              ],
            },
            {
              title: "Segurança",
              items: [
                "IAM com menor privilégio, papéis separados por serviço e ambiente",
                "Secrets Manager para credenciais",
                "KMS em repouso, TLS em trânsito",
                "Acesso público bloqueado em todos os buckets",
                "Políticas de retenção e classificação, considerando a LGPD",
              ],
            },
          ],
        },
        { kind: "note", title: "Quarentena", text: "Registros inválidos vão para quarentena com motivo, origem, lote e timestamp, em vez de sumir ou quebrar a execução." },
      ],
    },
    {
      id: "operations",
      label: "08 · Observabilidade e FinOps",
      title: "Custo é consequência de como o dado está organizado.",
      intro: "O CloudWatch centraliza logs, métricas e alarmes. Os alertas disparam só em situações acionáveis: pipeline fora do SLA, dataset crítico desatualizado, aumento de rejeições, DLQ crescendo ou consumo anormal no Athena.",
      blocks: [
        {
          kind: "table",
          head: ["Dimensão", "O que é acompanhado"],
          rows: [
            ["Pipeline", "Duração por DAG e task"],
            ["Confiabilidade", "Taxa de sucesso, falhas e retries"],
            ["Mensageria", "Backlog, idade das mensagens e tamanho da DLQ"],
            ["Lakehouse", "Quantidade e tamanho médio dos arquivos"],
            ["Athena", "Duração das consultas e bytes escaneados"],
            ["Freshness", "Atraso entre a atualização na origem e a publicação"],
            ["FinOps", "Custo por serviço, domínio e workload"],
          ],
        },
        {
          kind: "lists",
          groups: [
            {
              title: "Menos bytes escaneados no Athena",
              items: [
                "Parquet colunar com compressão adequada",
                "Partições alinhadas aos filtros reais",
                "Colunas explícitas, sem SELECT * em tabela grande",
                "Compactação de small files",
                "Workgroups por domínio, com limite de scan onde faz sentido",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "decisions",
      label: "09 · Decisões",
      title: "Cada escolha veio com um custo, por escrito.",
      blocks: [
        {
          kind: "table",
          head: ["Decisão", "Por quê", "Trade-off"],
          rows: [
            ["S3 como storage central", "Escala, storage desacoplado do compute", "Exige governança de layout, lifecycle e permissões"],
            ["Apache Iceberg", "Snapshots, evolução de schema, transações", "Manutenção de metadados e arquivos"],
            ["Airflow no MWAA", "Dependências, agendamento, backfills", "Dimensionamento e operação do ambiente"],
            ["Step Functions", "Workflows serverless baseados em estado", "Fluxos complexos pedem disciplina de desenho"],
            ["SQS", "Desacoplamento e absorção de picos", "Exige idempotência e tratamento de DLQ"],
            ["DynamoDB", "Estado gerenciado e de baixa latência", "As chaves precisam ser bem modeladas"],
            ["Athena", "SQL serverless direto no lake", "O custo acompanha os bytes escaneados"],
          ],
        },
      ],
    },
    {
      id: "incidents",
      label: "10 · Incidentes",
      title: "Três problemas, e o que cada um ensinou.",
      blocks: [
        {
          kind: "items",
          items: [
            {
              title: "Explosão de small files",
              text: "O planejamento e a leitura das consultas ficaram lentos em tabelas com ingestão frequente. Corrigido com compactação seletiva em janelas controladas, revisão da frequência de ingestão e monitoramento do tamanho médio dos arquivos.",
              proof: "Otimizar só o processamento não basta: o layout físico do dado define o custo analítico.",
            },
            {
              title: "Reprocessamento duplicado",
              text: "Um evento repetido disparava o mesmo fluxo de novo: uma etapa de integração não tinha chave de idempotência consistente. Corrigido com id de lote determinístico, estado persistido e validação antes de qualquer escrita.",
              proof: "Retry é normal em sistema distribuído; idempotência precisa ser desenhada desde o início.",
            },
            {
              title: "Athena lendo demais",
              text: "Consultas recorrentes escaneavam muito mais do que o necessário: filtros desalinhados com as partições, colunas demais, arquivos pequenos. Corrigido com um novo modelo de partição, Parquet, projeção de colunas e compactação.",
              proof: "Custo de consulta vem de como o dado é desenhado e consumido, não só da ferramenta.",
            },
          ],
          proofLabel: "Lição",
        },
      ],
    },
  ],
}

export const lakehouseCase = { en, pt }
