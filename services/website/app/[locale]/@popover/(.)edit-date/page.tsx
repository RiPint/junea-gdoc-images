import { Suspense } from "react";
import { EditDatePopover } from "./_components/edit-date-popover";

export default function EditDatePage() {
  return (
    <Suspense fallback={null}>
      <EditDatePopover />
    </Suspense>
  );
}
