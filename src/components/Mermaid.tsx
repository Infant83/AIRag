import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import { v4 as uuidv4 } from 'uuid';

mermaid.initialize({
  startOnLoad: true,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'Inter, sans-serif',
});

interface MermaidProps {
  chart: string;
}

export default function Mermaid({ chart }: MermaidProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const id = `mermaid-${uuidv4()}`;

  useEffect(() => {
    if (containerRef.current && chart) {
      mermaid.render(id, chart).then((result) => {
        if (containerRef.current) {
          containerRef.current.innerHTML = result.svg;
        }
      }).catch((err) => {
        console.error('Mermaid rendering failed', err);
        if (containerRef.current) {
          containerRef.current.innerHTML = `<div class="text-red-500 text-sm">Failed to render diagram</div>`;
        }
      });
    }
  }, [chart, id]);

  return <div ref={containerRef} className="flex justify-center" />;
}
