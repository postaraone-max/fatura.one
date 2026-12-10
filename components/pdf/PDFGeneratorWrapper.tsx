import type React from 'react';
import dynamic from 'next/dynamic';

// Dynamically import PDFGenerator to avoid SSR issues
export const PDFGenerator = dynamic<React.ComponentType<any>>(
  () =>
    import('./PDFGenerator').then(
      (mod: any) => (mod.PDFGenerator || mod.default) as React.ComponentType<any>
    ),
  { ssr: false }
);

export type { InvoiceData, TemplateType } from './PDFGenerator';
