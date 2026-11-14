import { Button } from "react-aria-components";
import { Download } from "lucide-react";

/** All backup entry points invoke the existing workspace owner. */
export function WorkspaceBackupButton({
  className = "m-button",
  label = "Download backup",
  iconOnly = false,
}: {
  className?: string;
  label?: string;
  iconOnly?: boolean;
}) {
  return (
    <Button
      className={className}
      aria-label={iconOnly ? label : undefined}
      onPress={() => window.StudioBridge.exportJSON()}
    >
      <Download aria-hidden="true" />
      {!iconOnly && label}
    </Button>
  );
}
