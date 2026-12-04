import { describe, expect, it } from "vitest";
import { applyMove, moveToColumnEnd } from "./kanban";
import type { Column } from "./types";

const t = (id: string, columnId: string) => ({ id, columnId, title: id, description: "", subtasks: [] });
const board = (): Column[] => [
  { id: "a", name: "A", tasks: [t("1", "a"), t("2", "a"), t("3", "a")] },
  { id: "b", name: "B", tasks: [t("4", "b")] },
];
const ids = (cols: Column[]) => cols.map((c) => c.tasks.map((x) => x.id));

describe("applyMove", () => {
  it("reorders within a column (toIndex counted with the card removed)", () => {
    const out = applyMove(board(), { cardId: "1", fromColumnId: "a", toColumnId: "a", fromIndex: 0, toIndex: 2 });
    expect(ids(out)).toEqual([["2", "3", "1"], ["4"]]);
  });

  it("moves across columns and updates columnId", () => {
    const out = applyMove(board(), { cardId: "2", fromColumnId: "a", toColumnId: "b", fromIndex: 1, toIndex: 0 });
    expect(ids(out)).toEqual([["1", "3"], ["2", "4"]]);
    expect(out[1].tasks[0].columnId).toBe("b");
  });

  it("clamps an out-of-range index to the end", () => {
    const out = applyMove(board(), { cardId: "1", fromColumnId: "a", toColumnId: "b", fromIndex: 0, toIndex: 99 });
    expect(ids(out)).toEqual([["2", "3"], ["4", "1"]]);
  });

  it("ignores stale moves", () => {
    const input = board();
    expect(applyMove(input, { cardId: "9", fromColumnId: "a", toColumnId: "b", fromIndex: 0, toIndex: 0 })).toBe(input);
    expect(applyMove(input, { cardId: "1", fromColumnId: "x", toColumnId: "b", fromIndex: 0, toIndex: 0 })).toBe(input);
  });

  it("does not mutate the input", () => {
    const input = board();
    applyMove(input, { cardId: "1", fromColumnId: "a", toColumnId: "b", fromIndex: 0, toIndex: 0 });
    expect(ids(input)).toEqual([["1", "2", "3"], ["4"]]);
  });
});

describe("moveToColumnEnd", () => {
  it("appends to the target column", () => {
    expect(ids(moveToColumnEnd(board(), "1", "b"))).toEqual([["2", "3"], ["4", "1"]]);
  });
  it("is a no-op for the same column", () => {
    const input = board();
    expect(moveToColumnEnd(input, "1", "a")).toBe(input);
  });
});
