import {
  SimulatorReferencePage,
  simulatorReferenceMetadata,
} from "@/components/simulator/reference-page";

export function generateMetadata() {
  return simulatorReferenceMetadata("modes");
}

export default function SimulatorModesPage() {
  return <SimulatorReferencePage kind="modes" />;
}
