'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Entrada por reveal das seções do acervo — o bloco sobe 14px e revela uma
 * única vez, na curva de easing da Biblioteca Digital. Observa e desconecta,
 * então nada reanima a cada scroll. Com `prefers-reduced-motion`, a classe
 * `.bib-reveal` já nasce neutralizada no CSS do tema, então o conteúdo
 * aparece imediatamente sem precisar de condição aqui.
 *
 * Existe em paralelo ao `components/site/Reveal.tsx` de propósito: aquele
 * depende das classes do site institucional, este das classes `bib-*` da
 * biblioteca, e os dois temas são carregados em layouts diferentes.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = 'div',
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  as?: 'div' | 'section' | 'header' | 'li';
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`bib-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
