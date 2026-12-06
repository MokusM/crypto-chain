export function at<T>(list: readonly T[], index: number): T {
	const item = list[index];
	if (item === undefined) throw new RangeError(`No item at ${index} of ${list.length}`);
	return item;
}
