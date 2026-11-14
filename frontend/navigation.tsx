import React from "react";
import { Button, Tooltip, TooltipTrigger } from "react-aria-components";
import type { Section } from "./types";
import { sections } from "./sections";
export function Nav({
  current,
  onGo,
  expanded = false,
}: {
  current: Section;
  onGo: (id: Section) => void;
  expanded?: boolean;
}) {
  let last = "";
  return (
    <nav
      className={"m-nav " + (expanded ? "expanded" : "")}
      aria-label="Studio sections"
    >
      {sections.map((s) => {
        const show = s.group !== last;
        last = s.group;
        const item = (
          <Button
            className={"m-navitem " + (current === s.id ? "active" : "")}
            aria-current={current === s.id ? "page" : undefined}
            aria-label={s.name}
            onPress={() => onGo(s.id)}
          >
            <s.icon aria-hidden="true" />
            {expanded && <span>{s.name}</span>}
          </Button>
        );
        return (
          <React.Fragment key={s.id}>
            {expanded && show && s.group && (
              <span className="m-navgroup">{s.group}</span>
            )}
            {expanded ? item : (
              <TooltipTrigger delay={250}>
                {item}
                <Tooltip className="m-navtooltip" placement="right" offset={10}>
                  {s.name}
                </Tooltip>
              </TooltipTrigger>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
