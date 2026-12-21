import type { CellValue } from './SheetData.d.ts'

export interface Cell<ParsedNumber = number> {
	value: CellValue<ParsedNumber>;
	formatId?: number;
	format?: string;
	formula?: string;
}

export type DetailedSheet<ParsedNumber = number> = {
	sheet: string;
	cells: Cell<ParsedNumber>[][];
	mergedCells: CellRange[];
}

type CellRange = [[number, number], [number, number]]

// interface CellRange {
// 	from: {
// 		row: number,
// 		column: number
// 	};
// 	to: {
// 		row: number,
// 		column: number
// 	};
// }