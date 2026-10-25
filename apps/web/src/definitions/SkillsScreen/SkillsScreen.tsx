import { useState, type FC } from "react";

import type { Skill } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { Markdown } from "../../ui/Markdown/Markdown.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { definitionColumns, definitionList, definitionRecipe } from "../definitions.css.ts";

export type SkillsScreenProps = {
  readonly skills: readonly Skill[];
};

/** The skills agents can load on demand (D38), with each one's SKILL.md. They are edited as files in the package. */
export const SkillsScreen: FC<SkillsScreenProps> = ({ skills }) => {
  const [selectedName, setSelectedName] = useState(skills[0]?.name ?? "");
  const selected = skills.find((skill) => skill.name === selectedName);
  const handleSelect = (name: string) => (): void => setSelectedName(name);

  const header = (
    <PageHeader
      title="Skills"
      description="Know-how an agent loads when the work calls for it. Standards and agents name the skills they may use."
    />
  );
  if (skills.length === 0) {
    return (
      <>
        {header}
        <EmptyState>
          No skills are installed. A skill is skills/&lt;name&gt;/SKILL.md in a package.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      {header}
      <div className={definitionColumns}>
        <ul className={definitionList} aria-label="Skills">
          {skills.map((skill) => (
            <li key={skill.name}>
              <button
                type="button"
                className={definitionRecipe({
                  isSelected: skill.name === selectedName,
                })}
                onClick={handleSelect(skill.name)}
              >
                <strong>{skill.name}</strong>
                <span>{skill.description}</span>
              </button>
            </li>
          ))}
        </ul>
        {selected === undefined ? null : <SkillDetail skill={selected} />}
      </div>
    </>
  );
};

const SkillDetail: FC<{ readonly skill: Skill }> = ({ skill }) => (
  <Card>
    <SectionLabel>{`skills/${skill.name}/SKILL.md`}</SectionLabel>
    <Markdown text={skill.body} />
  </Card>
);
