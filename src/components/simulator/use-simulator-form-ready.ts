import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

/** Prevent native form navigation before the local submit handler is ready. */
export function useSimulatorFormReady() {
  return useSyncExternalStore(subscribe, clientReady, serverReady);
}
