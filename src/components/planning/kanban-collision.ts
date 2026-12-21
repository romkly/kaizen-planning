import {
  closestCenter,
  pointerWithin,
  type CollisionDetection,
} from "@dnd-kit/core";

// A drag preview can be wider than a column. Use the actual pointer for
// mouse and touch, and keep center-based targeting for keyboard sensors.
export const kanbanCollision: CollisionDetection = (args) => {
  if (!args.pointerCoordinates) return closestCenter(args);

  const hits = pointerWithin(args);
  const isCard = (hit: (typeof hits)[number]) =>
    Boolean(hit.data?.droppableContainer.data.current?.sortable);

  // Ignore cards clipped outside their scrollable column. Prefer a card
  // inside the column so dropping on a sibling still reorders the list.
  const column = hits.find((hit) => !isCard(hit));
  if (!column) return [];
  return [hits.find(isCard) ?? column];
};
