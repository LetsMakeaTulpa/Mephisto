import ResourceMonitor from "./ResourceMonitor";
import ApprovalQueue from "./ApprovalQueue";

export default function RightRail() {
  return (
    <aside className="flex w-[340px] shrink-0 flex-col border-l border-obsidian-700 bg-obsidian-900">
      <ResourceMonitor />
      <ApprovalQueue />
    </aside>
  );
}
