import { useMemo } from "react";

type Position = {
  top: string;
  left: string;
  delay: number;
};

export function useUniqueRandomPositions(
  count: number,
  gridSize: number = 10
): Position[] {
  return useMemo(() => {
    // Tạo lưới
    const grid: [number, number][] = [];
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        grid.push([i, j]);
      }
    }

    // Shuffle lưới
    for (let i = grid.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [grid[i], grid[j]] = [grid[j], grid[i]];
    }

    // Lấy `count` vị trí
    const selected = grid.slice(0, count);

    return selected.map(([row, col]) => ({
      top: `${(row / gridSize) * 90}%`,
      left: `${(col / gridSize) * 90}%`,
      delay: Math.random() * 0.5,
    }));
  }, [count, gridSize]);
}
