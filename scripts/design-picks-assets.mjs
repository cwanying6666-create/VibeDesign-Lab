import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../design-picks/', import.meta.url);
const runtimeFiles = [
  'archive/', 'content.json', 'comments.json', 'paths.json',
  'assets/external-arrow.svg', 'assets/favorite-star-hover.svg', 'assets/favorite-star.svg',
  'assets/next-arrow.svg', 'assets/previous-arrow.svg',
  'fonts/Inter-OFL.txt', 'fonts/SmileySans-OFL.txt', 'fonts/SourceHanSans-OFL.txt',
];

export function designPicksAssets() {
  return {
    name: 'design-picks-assets',
    apply: 'build',
    async generateBundle() {
      const emit = async (file) => {
        const target = new URL(file, root);
        if (file.endsWith('/')) {
          const names = await readdir(target, { withFileTypes: true });
          await Promise.all(names.map((entry) => emit(file + entry.name + (entry.isDirectory() ? '/' : ''))));
        } else {
          this.emitFile({ type: 'asset', fileName: 'design-picks/' + file, source: await readFile(target) });
        }
      };

      await Promise.all(runtimeFiles.map(emit));
    },
  };
}
