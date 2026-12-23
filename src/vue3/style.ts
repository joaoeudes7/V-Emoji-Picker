export const VUE3_STYLES = `
#EmojiPicker.emoji-picker {
  --ep-color-bg: #f0f0f0;
  --ep-color-sbg: #f6f6f6;
  --ep-color-border: #e4e4e4;
  --ep-color-text: #4a4a4a;
  --ep-color-active: #009688;
  display: inline-flex;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeSpeed;
  flex-direction: column;
  align-items: center;
  background-color: var(--ep-color-bg);
  border-radius: 4px;
  border: 1px solid var(--ep-color-border);
  overflow: hidden;
  width: 325px;
  user-select: none;
  color: var(--ep-color-text);
}
#EmojiPicker.emoji-picker.dark {
  --ep-color-bg: #191B1A;
  --ep-color-sbg: #212221;
  --ep-color-border: #3E3D42;
  --ep-color-text: #f0f0f0;
  --ep-color-active: #009688;
}
#EmojiPicker #Categories {
  display: flex;
  width: 100%;
  flex-direction: row;
  align-items: center;
  border-bottom: 1px solid var(--ep-color-border);
  background: var(--ep-color-bg);
  overflow-x: auto;
}
#EmojiPicker .category {
  flex: 1;
  padding: 5px;
  text-align: center;
  cursor: pointer;
}
#EmojiPicker .category.active {
  border-bottom: 3px solid var(--ep-color-active);
  filter: saturate(3);
  padding-bottom: 2px;
}
#EmojiPicker .category:hover { filter: saturate(3); }
#EmojiPicker .category:focus-visible {
  outline: 2px solid var(--ep-color-active);
  outline-offset: -2px;
}
#EmojiPicker .svg { display: inline-block; vertical-align: middle; }
#EmojiPicker #InputSearch { display: block; width: 100%; max-width: 100%; }
#EmojiPicker .container-search {
  position: relative;
  display: block;
  box-sizing: border-box;
  width: 100%;
  margin: 5px 0;
  padding: 0 5%;
}
#EmojiPicker .container-search input {
  width: 100%;
  font-size: 14px;
  padding: 6px 28px 6px 8px;
  box-sizing: border-box;
  border-radius: 8px;
  background: var(--ep-color-sbg);
  color: var(--ep-color-text);
  border: 1px solid var(--ep-color-border);
}
#EmojiPicker .clear-search {
  position: absolute;
  top: 50%;
  right: calc(5% + 4px);
  transform: translateY(-50%);
  border: 0;
  background: transparent;
  color: var(--ep-color-text);
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
  padding: 2px 4px;
}
#EmojiPicker #Emojis {
  font-family: Twemoji, NotomojiColor, Notomoji, EmojiOne Color, Symbola, Noto,
    Segoe UI Emoji, OpenSansEmoji, monospace;
  display: block;
  width: 100%;
  max-width: 100%;
  color: var(--ep-color-text);
}
#EmojiPicker .container-emoji {
  overflow-x: hidden;
  overflow-y: scroll;
  height: 350px;
}
#EmojiPicker .grid-emojis {
  display: grid;
  margin: 5px 0;
  justify-items: center;
}
#EmojiPicker .emoji {
  display: inline-block;
  text-align: center;
  padding: 3px;
  box-sizing: content-box;
  overflow: hidden;
  transition: transform 0.2s;
  cursor: pointer;
}
#EmojiPicker .emoji:hover { transform: scale(1.05); }
#EmojiPicker .emoji:focus-visible {
  outline: 2px solid var(--ep-color-active);
  border-radius: 8px;
}
#EmojiPicker .emoji.border:hover {
  background: #00000010;
  border-radius: 8px;
}
#EmojiPicker .category-title {
  text-transform: uppercase;
  font-size: 0.8em;
  padding: 5px 0 0 16px;
  color: #676666;
}
#EmojiPicker .category-title:not(:first-of-type) { padding: 10px 0 0 16px; }
#EmojiPicker .empty-state {
  padding: 24px 12px;
  text-align: center;
  font-size: 0.9em;
  color: var(--ep-color-text);
  opacity: 0.75;
}
@media screen and (max-width: 325px) {
  #EmojiPicker.emoji-picker { width: 100%; }
}
`;

export const injectStyle = (css: string, id = 'v-emoji-picker-style'): void => {
  if (typeof document === 'undefined') return;
  if (document.getElementById(id)) return;
  const style = document.createElement('style');
  style.id = id;
  style.textContent = css;
  document.head.appendChild(style);
};
