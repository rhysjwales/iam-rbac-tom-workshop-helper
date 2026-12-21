/** Built-in synthetic demo: a fictional user access export for Taff Valley Services. */
import longCsv from './user-access-export.csv?raw';
import wideCsv from './user-access-export-wide.csv?raw';

export interface DemoFile {
  fileName: string;
  text: string;
}

export const DEMO_FILES: Record<'long' | 'wide', DemoFile> = {
  long: { fileName: 'user-access-export.csv (demo)', text: longCsv },
  wide: { fileName: 'user-access-export-wide.csv (demo, wide format)', text: wideCsv },
};

export const DEMO_LABEL = 'Taff Valley Services user access export (fictional)';
