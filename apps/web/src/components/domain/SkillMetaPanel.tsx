import { Clock, Eye, Github, ArrowUpRight, FileText } from "lucide-react";
import { Card } from "@devfellowship/components";
import type { Skill } from "@/types";
import { formatDate } from "@/lib/format";
import { skillMdGithubUrl } from "@/lib/readme";
import { useAuth } from "@/hooks/useAuth";
import { DFL_OS_SKILLS_URL } from "@/consts/dfl-os";
import { VisibilityBadge } from "./VisibilityBadge";

interface SkillMetaPanelProps {
  skill: Skill;
}

const Divider = () => <div className="h-px bg-[hsl(215_15%_14%)]" />;

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-[13px] text-[hsl(212_11%_58%)]">
        {icon}
        {label}
      </div>
      {value}
    </div>
  );
}

export function SkillMetaPanel({ skill }: SkillMetaPanelProps) {
  const { token } = useAuth();
  const skillMdUrl = skillMdGithubUrl(skill.source, skill.slug);
  return (
    <Card className="flex flex-col gap-[14px] p-[18px]">
      <Row
        icon={<Clock className="h-[15px] w-[15px]" />}
        label="Updated"
        value={
          <span className="text-[13px] font-medium text-[hsl(208_28%_80%)]">
            {formatDate(skill.updatedAt)}
          </span>
        }
      />
      <Divider />
      <Row
        icon={<Github className="h-[15px] w-[15px]" />}
        label="Source"
        value={
          <a
            href={`https://github.com/${skill.source}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[13px] font-semibold text-[hsl(33_82%_62%)] hover:underline"
          >
            {skill.source}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        }
      />
      <Divider />
      <Row
        icon={<Eye className="h-[15px] w-[15px]" />}
        label="Visibility"
        value={
          <div className="flex flex-wrap items-center justify-end gap-2">
            <VisibilityBadge visibility={skill.visibility} />
            {token && (
              <a
                href={DFL_OS_SKILLS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[13px] font-semibold text-[hsl(33_82%_62%)] hover:underline"
              >
                Change in DFL OS
                <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>
        }
      />
      {skillMdUrl && (
        <>
          <Divider />
          <a
            href={skillMdUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between text-[13px] text-[hsl(212_11%_58%)] transition-colors hover:text-foreground/80"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-[15px] w-[15px]" />
              SKILL.md
            </span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </>
      )}
    </Card>
  );
}
