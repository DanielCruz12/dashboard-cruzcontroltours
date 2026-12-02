import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import DriverList from "@/features/driver/components/driver-table/driver-table";

const ListDrivers = () => {
  return (
    <RequireRole allow={["superadmin", "host", "admin"]}>
      <PageContainer scrollable={false}>
        <div className="flex flex-1 flex-col space-y-4">
          <Heading
            title="Conductores"
            description="Crea, edita y gestiona los conductores de los despachos."
          />
          <DriverList />
        </div>
      </PageContainer>
    </RequireRole>
  );
};

export default ListDrivers;
