import { useState } from "react";
import { Cloud, Container, Boxes, Database, ShieldAlert, ExternalLink, Copy, Check } from "lucide-react";

interface Tool {
  id: string;
  name: string;
  icon: typeof Cloud;
  description: string;
  checkCommand: string;
  installHint: string;
  docsUrl: string;
  billable?: boolean;
}

const TOOLS: Tool[] = [
  { id: "docker", name: "Docker", icon: Container, description: "Containerize and run apps locally.", checkCommand: "docker --version", installHint: "Install Docker Desktop for your OS.", docsUrl: "https://docs.docker.com/get-started/" },
  { id: "kubectl", name: "Kubernetes", icon: Boxes, description: "Orchestrate containers at scale.", checkCommand: "kubectl version --client", installHint: "Install kubectl, then configure a cluster context.", docsUrl: "https://kubernetes.io/docs/tasks/tools/" },
  { id: "aws", name: "AWS CLI", icon: Cloud, description: "Manage Amazon Web Services.", checkCommand: "aws --version", installHint: "Install AWS CLI v2, then run aws configure.", docsUrl: "https://docs.aws.amazon.com/cli/latest/userguide/", billable: true },
  { id: "az", name: "Azure CLI", icon: Cloud, description: "Manage Microsoft Azure.", checkCommand: "az version", installHint: "Install Azure CLI, then az login.", docsUrl: "https://learn.microsoft.com/cli/azure/", billable: true },
  { id: "gcloud", name: "Google Cloud CLI", icon: Cloud, description: "Manage Google Cloud Platform.", checkCommand: "gcloud --version", installHint: "Install the gcloud CLI, then gcloud init.", docsUrl: "https://cloud.google.com/sdk/docs/install", billable: true },
  { id: "psql", name: "PostgreSQL client", icon: Database, description: "Connect to and query PostgreSQL.", checkCommand: "psql --version", installHint: "Install the postgresql client package.", docsUrl: "https://www.postgresql.org/docs/current/app-psql.html" },
  { id: "mysql", name: "MySQL client", icon: Database, description: "Connect to and query MySQL.", checkCommand: "mysql --version", installHint: "Install the mysql client package.", docsUrl: "https://dev.mysql.com/doc/" },
  { id: "terraform", name: "Terraform", icon: Cloud, description: "Infrastructure as code.", checkCommand: "terraform version", installHint: "Install Terraform, then terraform init in a config dir.", docsUrl: "https://developer.hashicorp.com/terraform/cli", billable: true },
];

export function CloudPage() {
  const [copied, setCopied] = useState<string | null>(null);

  function copy(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1200);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Cloud & DevOps Center</h1>
        <p className="text-sm text-text-dim">
          Browser edition cannot detect your installed CLIs — use the desktop edition for live detection.
          Below are safe reference commands. Commands marked <span className="text-warning">billable</span> can create real cloud resources that cost money.
        </p>
      </header>

      <div className="mb-4 flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
        <ShieldAlert size={16} className="mt-0.5 shrink-0" />
        FahimX never runs cloud-mutating commands automatically. Provisioning, deletion, and billing-affecting operations always require explicit approval in the desktop app.
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <div key={t.id} className="rounded-lg border border-border bg-surface p-5">
            <div className="mb-2 flex items-center gap-2">
              <t.icon size={18} className="text-accent" />
              <h2 className="font-semibold">{t.name}</h2>
              {t.billable && <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium uppercase text-warning">billable</span>}
            </div>
            <p className="mb-3 text-sm text-text-dim">{t.description}</p>
            <div className="mb-3 flex items-center gap-2 rounded-md bg-bg p-2">
              <code className="mono flex-1 truncate text-xs text-accent">{t.checkCommand}</code>
              <button onClick={() => copy(t.checkCommand, t.id)} className="text-text-dim hover:text-text" aria-label={`Copy ${t.checkCommand}`}>
                {copied === t.id ? <Check size={13} className="text-success" /> : <Copy size={13} />}
              </button>
            </div>
            <p className="mb-2 text-xs text-text-dim">{t.installHint}</p>
            <a href={t.docsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
              Official docs <ExternalLink size={11} />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
