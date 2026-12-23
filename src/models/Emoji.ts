export interface IEmoji {
  data: string;
  category: string;
  aliases: string[];
  addedIn?: string;
  skinVariations?: Record<string, string>;
}

export class Emoji implements IEmoji {
  constructor(
    public data: string,
    public category: string,
    public aliases: string[],
    public addedIn?: string,
    public skinVariations?: Record<string, string>
  ) { }
}
