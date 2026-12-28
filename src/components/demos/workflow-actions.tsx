import { useState, type KeyboardEvent } from "react";
import { restoreAt, useDemoUndo } from "./demo-actions";

type Edge = { from: string; to: string };
type Node = { id: string; position: { x: number; y: number } };

export function useWorkflow<T extends Node>(initial: T[], targets: Record<string, string[]>) {
  const [nodes, setNodes] = useState(initial);
  const [connections, setConnections] = useState<Edge[]>([]);
  const { remember, dismiss, feedback } = useDemoUndo();

  function removeNode(id: string) {
    const index = nodes.findIndex((node) => node.id === id);
    const removed = nodes[index];
    const affected = connections.filter((edge) => edge.from === id || edge.to === id);
    setNodes(nodes.filter((node) => node.id !== id));
    setConnections(connections.filter((edge) => !affected.includes(edge)));
    remember(() => {
      setNodes((items) => restoreAt(items, removed, index));
      setConnections((edges) => [...edges, ...affected.filter((edge) =>
        !edges.some((other) => edge.from === other.from && edge.to === other.to)
      )]);
    });
  }

  // Each output in the existing demos has a single valid destination.
  function connect(from: string) {
    const to = targets[from]?.[0];
    if (!nodes.some((node) => node.id === to)) return;
    setConnections((edges) => edges.some((edge) => edge.from === from && edge.to === to)
      ? edges : [...edges, { from, to }]);
  }

  function move(event: KeyboardEvent, node: T) {
    if (event.target !== event.currentTarget) return;
    const step = event.shiftKey ? 32 : 8;
    const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
    const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
    const el = event.currentTarget;
    const canvas = el.parentElement;
    if (!canvas || (!dx && !dy)) return;
    event.preventDefault();
    const x = Math.max(0, Math.min(canvas.clientWidth - el.clientWidth, node.position.x + dx));
    const y = Math.max(0, Math.min(canvas.clientHeight - el.clientHeight, node.position.y + dy));
    setNodes((items) => items.map((item) => item.id === node.id ? { ...item, position: { x, y } } : item));
  }

  return { nodes, setNodes, connections, setConnections, removeNode, feedback, dismiss, connect, move };
}
