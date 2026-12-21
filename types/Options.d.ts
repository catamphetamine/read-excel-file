export interface Options<ParsedNumber = number> {
	trim?: boolean;
	parseNumber?: (string: string) => ParsedNumber;
	dateFormat?: string;
	worker?: boolean;
}

export interface OptionsForDetailedSheet<ParsedNumber = number> extends Options<ParsedNumber> {
	detailed: true;
}