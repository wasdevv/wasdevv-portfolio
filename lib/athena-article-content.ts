import type { Case } from "@/components/case/case-page"

// /writing/athena-cost: one technical write-up drawn from the data platform
// case. Figures match lib/lakehouse-content.ts; the cost covers Athena only.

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

const math = `reduction = (1 - 95 GB / 1,800 GB) × 100 = 94.7%
savings   = US$ 18,500 - US$ 7,900  = US$ 10,600 / month`

const mathPt = `redução  = (1 - 95 GB / 1.800 GB) × 100 = 94,7%
economia = US$ 18.500 - US$ 7.900   = US$ 10.600 / mês`

const en: Case = {
  label: "Writing · Data engineering",
  title: "How I cut Athena query cost by 57%",
  tagline: "Query cost is a consequence of *how the data is laid out*, not of the tool.",
  lead:
    "On a client's AWS lakehouse, the monthly analytics bill grew with the data. The fix was not a bigger budget or a different engine: it was partitions that match real filters, columnar files, compaction and limits per workload.",
  meta: ["Client project · contract", "Athena", "Apache Iceberg", "~5 min read"],
  stack: ["Athena", "Apache Iceberg", "Parquet", "AWS Glue", "S3"],
  links: [{ label: "Full data platform case", href: "/data-platform" }],
  sections: [
    {
      id: "problem",
      label: "01 · Symptom",
      title: "Queries read *far more* than they used.",
      blocks: [
        {
          kind: "text",
          text:
            "Recurring analytical queries were scanning around 1.8 TB on the critical paths, and Athena charges by bytes scanned. Monthly query cost sat at US$ 18,500 and kept climbing as volume went from 650 GB to 2.4 TB a day.",
        },
      ],
    },
    {
      id: "investigation",
      label: "02 · Investigation",
      title: "Three causes, all in the *layout*.",
      blocks: [
        {
          kind: "items",
          items: [
            { title: "Filters did not hit partitions", text: "The most common filters did not line up with the partition scheme, so Athena opened far more partitions than the answer needed." },
            { title: "Too many columns", text: "SELECT * on wide tables pulled columns nobody used in the result." },
            { title: "Small files", text: "Frequent ingestion left thousands of tiny objects per partition, which inflated planning time and metadata reads." },
          ],
        },
      ],
    },
    {
      id: "changes",
      label: "03 · Changes",
      title: "Make the engine read *less*.",
      blocks: [
        {
          kind: "steps",
          items: [
            "Parquet with compression for every analytical table, so only the selected columns are read.",
            "Partitions chosen from real query filters. Never by high-cardinality ids like customer_id, which create thousands of tiny partitions.",
            "Explicit column lists instead of SELECT * on large tables.",
            "Iceberg compaction in controlled windows, plus snapshot expiry and orphan-file cleanup only after validation.",
            "Separate Athena workgroups per domain or workload, with bytes-scanned limits where it made sense.",
          ],
        },
        { kind: "code", label: "Partitioned by how it is read", text: ddl },
      ],
    },
    {
      id: "results",
      label: "04 · Results",
      title: "Same questions, *a twentieth* of the bytes.",
      blocks: [
        {
          kind: "compare",
          head: ["Metric", "Before", "After"],
          rows: [
            { topic: "Bytes scanned, critical queries", before: "1.8 TB", after: "95 GB" },
            { topic: "Monthly Athena query cost", before: "US$ 18,500", after: "US$ 7,900" },
            { topic: "Small files, priority datasets", before: "baseline", after: "−68%" },
            { topic: "Read time, selected queries", before: "baseline", after: "−41%" },
          ],
        },
        { kind: "code", label: "The math", text: math },
        {
          kind: "note",
          title: "What this number does not include",
          text:
            "The 57.3% is Athena query cost only, about US$ 127,200 a year. Glue, MWAA, S3 and data transfer are separate lines and were tuned on their own: incremental processing, fewer shuffles and right-sized workers.",
        },
      ],
    },
    {
      id: "lesson",
      label: "05 · Lesson",
      title: "Design the data for the *question*.",
      blocks: [
        {
          kind: "text",
          text:
            "Optimizing the processing is not enough. The physical layout of the data decides what every query costs, so I now start from the filters people actually run and work backwards to partitions, file sizes and columns.",
        },
      ],
    },
  ],
}

const pt: Case = {
  label: "Texto · Engenharia de dados",
  title: "Como cortei 57% do custo do Athena",
  tagline: "Custo de consulta é consequência de *como o dado está organizado*, não da ferramenta.",
  lead:
    "No lakehouse na AWS de um cliente, a conta mensal de análise crescia junto com o dado. A solução não foi aumentar o orçamento nem trocar de engine: foram partições alinhadas aos filtros reais, arquivos colunares, compactação e limites por carga de trabalho.",
  meta: ["Projeto para cliente · PJ", "Athena", "Apache Iceberg", "~5 min de leitura"],
  stack: en.stack,
  links: [{ label: "Case completo da plataforma de dados", href: "/data-platform" }],
  sections: [
    {
      id: "problem",
      label: "01 · Sintoma",
      title: "Consultas liam *muito mais* do que usavam.",
      blocks: [
        {
          kind: "text",
          text:
            "Consultas analíticas recorrentes escaneavam cerca de 1,8 TB nos caminhos críticos, e o Athena cobra por byte escaneado. O custo mensal de consultas estava em US$ 18.500 e subia conforme o volume ia de 650 GB para 2,4 TB por dia.",
        },
      ],
    },
    {
      id: "investigation",
      label: "02 · Investigação",
      title: "Três causas, todas no *layout*.",
      blocks: [
        {
          kind: "items",
          items: [
            { title: "Filtros não batiam com as partições", text: "Os filtros mais comuns não batiam com o esquema de partição, então o Athena abria muito mais partições do que a resposta precisava." },
            { title: "Colunas demais", text: "SELECT * em tabelas largas trazia colunas que ninguém usava no resultado." },
            { title: "Arquivos pequenos", text: "A ingestão frequente deixava milhares de objetos minúsculos por partição, o que inflava o planejamento e a leitura de metadados." },
          ],
        },
      ],
    },
    {
      id: "changes",
      label: "03 · Mudanças",
      title: "Fazer a engine ler *menos*.",
      blocks: [
        {
          kind: "steps",
          items: [
            "Parquet com compressão em toda tabela analítica, para ler só as colunas selecionadas.",
            "Partições escolhidas a partir dos filtros reais. Nunca por ids de alta cardinalidade como customer_id, que geram milhares de partições minúsculas.",
            "Lista explícita de colunas no lugar de SELECT * em tabelas grandes.",
            "Compactação do Iceberg em janelas controladas, com expiração de snapshots e limpeza de arquivos órfãos só depois de validar.",
            "Workgroups do Athena separados por domínio ou carga, com limite de bytes escaneados onde fazia sentido.",
          ],
        },
        { kind: "code", label: "Particionado pelo jeito que é lido", text: ddl },
      ],
    },
    {
      id: "results",
      label: "04 · Resultados",
      title: "As mesmas perguntas, *um vinte avos* dos bytes.",
      blocks: [
        {
          kind: "compare",
          head: ["Métrica", "Antes", "Depois"],
          rows: [
            { topic: "Bytes escaneados, consultas críticas", before: "1,8 TB", after: "95 GB" },
            { topic: "Custo mensal de consultas no Athena", before: "US$ 18.500", after: "US$ 7.900" },
            { topic: "Arquivos pequenos, datasets prioritários", before: "base", after: "−68%" },
            { topic: "Tempo de leitura, consultas selecionadas", before: "base", after: "−41%" },
          ],
        },
        { kind: "code", label: "A conta", text: mathPt },
        {
          kind: "note",
          title: "O que esse número não inclui",
          text:
            "Os 57,3% são só o custo de consultas do Athena, cerca de US$ 127.200 por ano. Glue, MWAA, S3 e transferência de dados são linhas separadas e foram ajustadas à parte: processamento incremental, menos shuffle e workers no tamanho certo.",
        },
      ],
    },
    {
      id: "lesson",
      label: "05 · Lição",
      title: "Desenhe o dado para a *pergunta*.",
      blocks: [
        {
          kind: "text",
          text:
            "Otimizar só o processamento não basta. O layout físico do dado decide quanto cada consulta custa, então hoje eu começo pelos filtros que as pessoas realmente rodam e volto daí para partições, tamanho de arquivo e colunas.",
        },
      ],
    },
  ],
}

export const athenaArticle = { en, pt }
