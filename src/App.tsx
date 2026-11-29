import { useEffect, useRef } from "react";
import Header from "./components/Header";
import ProjectsRail from "./components/ProjectsRail";
import LogStream from "./components/LogStream";
import RightRail from "./components/RightRail";
import { StoreProvider, useStore } from "./state/Store";
import { nextMetric, randomChange, randomLog } from "./data/mock";
import type { MetricSample } from "./types";

function Ticker() {
  const { state, dispatch } = useStore();
  const lastSample = useRef<MetricSample>({
    cpu: state.metrics.cpu.at(-1) ?? 50,
    memory: state.metrics.memory.at(-1) ?? 60,
    disk: state.metrics.disk.at(-1) ?? 44,
    network: state.metrics.network.at(-1) ?? 320,
  });

  useEffect(() => {
    const t = setInterval(() => {
      lastSample.current = nextMetric(lastSample.current);
      const logs = Math.random() < 0.75 ? [randomLog()] : [];
      const change = Math.random() < 0.1 ? randomChange() : undefined;
      dispatch({ type: "tick", sample: lastSample.current, logs, change });
    }, 1200);
    return () => clearInterval(t);
  }, [dispatch]);

  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <div className="flex h-full flex-col">
        <Header />
        <div className="flex min-h-0 flex-1">
          <ProjectsRail />
          <LogStream />
          <RightRail />
        </div>
        <Ticker />
      </div>
    </StoreProvider>
  );
}
