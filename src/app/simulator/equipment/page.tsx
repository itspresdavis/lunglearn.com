import {
  SimulatorReferencePage,
  simulatorReferenceMetadata,
} from "@/components/simulator/reference-page";

export function generateMetadata() {
  return simulatorReferenceMetadata("equipment");
}

export default function SimulatorEquipmentPage() {
  return <SimulatorReferencePage kind="equipment" />;
}
