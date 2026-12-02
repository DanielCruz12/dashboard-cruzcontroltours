import PageContainer from "@/components/layouts/page-container";
import RequireRole from "@/components/require-role";
import { Heading } from "@/components/ui/heading";
import VehicleList from "@/features/vehicle/components/vehicle-table/vehicle-table";

const ListVehicles = () => {
  return (
    <RequireRole allow={["superadmin", "host", "admin"]}>
      <PageContainer scrollable={false}>
        <div className="flex flex-1 flex-col space-y-4">
          <Heading
            title="Vehículos"
            description="Crea, edita y gestiona los vehículos de los despachos."
          />
          <VehicleList />
        </div>
      </PageContainer>
    </RequireRole>
  );
};

export default ListVehicles;
