declare const discovery: {
  words(text: string): string[];
  index(product: {terms: string; tags: string[]}, palette: Record<string, string[]>, info: [string[], string, ...unknown[]]): Set<string>;
  matches(index: Set<string>, words: string[]): boolean;
};
export default discovery;
