import { Suspense } from "react";
import { EditLocationPopover } from "./_components/edit-location-popover";

export default function EditLocationPage() {
  return (
    <Suspense fallback={null}>
      <EditLocationPopover />
    </Suspense>
  );
}
