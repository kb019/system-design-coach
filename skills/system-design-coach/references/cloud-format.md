# cloud.json format (cloud view)

Write `cloud.json` in the session folder to show the user's diagram on one or more clouds.
The board adds a **Design / AWS / Google Cloud / Azure** switch above the canvas and a
**Cloud** tab. Each component's label becomes its cloud service, and the original name
moves underneath. The view is read-only; the user edits in Design view.

```json
{
  "summary": "Rough monthly estimates for the current design. Nothing is deployed until you say so.",
  "targets": {
    "aws": {
      "name": "AWS",
      "monthly_estimate": "$830",
      "monthly_usd": 830,
      "notes": "Optional markdown-lite text shown above the service list.",
      "nodes": {
        "o": {"service": "ECS Fargate", "detail": "2 tasks, 1 vCPU, 2 GB", "cost": "$72"},
        "p": {"service": "RDS for PostgreSQL", "detail": "db.t4g.medium, Multi-AZ", "cost": "$130"}
      },
      "annotations": [
        {"target": "k", "severity": "issue", "text": "MSK Serverless bills per cluster-hour…"}
      ],
      "files": ["infra/aws/main.tf", "infra/aws/ecs.tf"]
    },
    "gcp":   {"name": "Google Cloud", "...": "same shape"},
    "azure": {"name": "Azure", "...": "same shape"}
  }
}
```

- Keys under `targets` are shown in the order aws, gcp, azure, then any others.
  Other keys (e.g. `local`) work too.
- `nodes` is keyed by the diagram's node ids. Components you leave out (an external
  service like Stripe) keep their design label.
- `annotations` use the same shape and severities as `review.json`. They replace the
  review's badges and redlines while that cloud is shown.
- `monthly_usd` drives the comparison bars; `monthly_estimate` is the text shown.

## How to choose and price services
- Pick managed services that match each component's type and **details** (replicas,
  shard key, TTL, ordering needs). Check current service names, regions and prices with
  a web search or the provider's pricing page when you can. Say "rough estimate" and
  note the region and assumptions in `notes`.
- Redline real trade-offs: idle cost floors (e.g. a managed Kafka cluster for one
  topic), services a cloud lacks (e.g. email sending), protocol changes the code will
  need, and HA options that double cost.
- Prefer the simplest service that meets the stated requirements.

## Starter code
Write infrastructure as code in the user's repo, one folder per cloud
(`infra/aws/`, `infra/gcp/`, `infra/azure/`), in Terraform unless the user prefers
Pulumi, CDK or Bicep. Also write a `docker-compose.yml` so the design runs locally.
Secure defaults: private networking for data stores, encryption at rest, no public
databases, secrets in the provider's secret manager.
Run `terraform validate` and, if credentials exist, `terraform plan`.
**Never run `apply` or create resources unless the user explicitly asks**, and say what
it will cost first.
