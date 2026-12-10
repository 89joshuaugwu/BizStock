import { OwnerOnlyGuard } from "@/components/shells/OwnerOnlyGuard";
import { PageHeading } from "@/components/ui/WorkspaceUI";
import { StaffManagementTable } from "@/components/organisms/StaffManagementTable";

export default function StaffPage() {
  return (
    <OwnerOnlyGuard>
      <div>
        <PageHeading eyebrow="Management · Access" title="Team members" description="Create staff accounts and control access to your business workspace. Staff can record sales and view the catalogue."/>
        <StaffManagementTable />
      </div>
    </OwnerOnlyGuard>
  );
}
