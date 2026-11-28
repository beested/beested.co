'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import FooterText from '../../footer-text/footer-text';
import PageContainer from '../../page-container/page-container';

// "404" desenhado em pixels; cada pixel vira 2 caracteres (caractere é mais alto que largo)
const DIGITOS: Record<string, string[]> = {
  '4': ['#...#', '#...#', '#...#', '#####', '....#', '....#', '....#'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
};
const TEXTO = '404';
const CHEIO = '@%#&';
const RUIDO = '.,:;-~=+*x';
const ROWS = 7;

// grade: true = parte do número
const GRADE: boolean[][] = Array.from({ length: ROWS }, (_, y) =>
  [...TEXTO].flatMap((d, i) => {
    const linha = [...DIGITOS[d][y]].flatMap((p) => [p === '#', p === '#']);
    return i < TEXTO.length - 1 ? [...linha, false, false, false] : linha;
  })
);
const COLS = GRADE[0].length;

const sorteia = (s: string) => s[Math.floor(Math.random() * s.length)];

export default function NotFound() {
  const router = useRouter();
  const [rota, setRota] = useState('');
  const celulas = useRef<(HTMLSpanElement | null)[]>([]);
  const pre = useRef<HTMLPreElement>(null);

  useEffect(() => {
    setRota(window.location.pathname);

    // o número aparece embaralhado e vai assentando da esquerda para a direita
    const inicio = performance.now();
    let mouse: { x: number; y: number } | null = null;
    let raf = 0;
    let ultimo = 0;

    const onMove = (e: PointerEvent) => {
      const r = pre.current?.getBoundingClientRect();
      if (!r) return;
      mouse = {
        x: ((e.clientX - r.left) / r.width) * COLS,
        y: ((e.clientY - r.top) / r.height) * ROWS,
      };
    };
    const onLeave = () => (mouse = null);
    window.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('pointerleave', onLeave);

    const tick = (agora: number) => {
      raf = requestAnimationFrame(tick);
      if (agora - ultimo < 55) return; // ~18 trocas por segundo
      ultimo = agora;
      const t = (agora - inicio) / 1000;
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const el = celulas.current[y * COLS + x];
          if (!el) continue;
          const cheio = GRADE[y][x];
          const assentou = t > 0.25 + (x / COLS) * 0.9;
          const perto = mouse && Math.hypot((x - mouse.x) / 2, y - mouse.y) < 2.6;
          if (!assentou || (perto && Math.random() < 0.7)) {
            el.textContent = cheio ? sorteia(CHEIO + RUIDO) : Math.random() < 0.35 ? sorteia(RUIDO) : ' ';
          } else if (cheio) {
            if (el.dataset.c === undefined || Math.random() < 0.01) el.dataset.c = sorteia(CHEIO);
            el.textContent = el.dataset.c;
          } else {
            // poeira de fundo, bem discreta
            if (el.dataset.c === undefined || Math.random() < 0.004) el.dataset.c = Math.random() < 0.06 ? '·' : ' ';
            el.textContent = el.dataset.c;
          }
        }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <PageContainer>
      <div className="flex min-h-[78vh] flex-col justify-center px-4">
        <pre
          ref={pre}
          aria-label="404"
          className="select-none font-mono font-bold leading-[1.05] text-[clamp(10px,3.4vw,20px)] text-neutral-200"
        >
          {GRADE.map((linha, y) => (
            <div key={y} className="whitespace-pre">
              {linha.map((cheio, x) => (
                <span
                  key={x}
                  ref={(el) => {
                    celulas.current[y * COLS + x] = el;
                  }}
                  className={cheio ? '' : 'text-neutral-600'}
                >
                  {' '}
                </span>
              ))}
            </div>
          ))}
        </pre>

        <div className="mt-8 font-mono text-sm text-muted-foreground">
          <p>
            <span className="text-neutral-500">$</span> GET{' '}
            <span className="text-neutral-200">{rota || '/'}</span>
          </p>
          <p>
            <span className="text-neutral-500">→</span> 404, essa rota não existe
            <span className="ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[3px] animate-pulse bg-neutral-400" />
          </p>
        </div>

        <h1 className="mt-10 text-2xl font-bold">Tá procurando o quê?</h1>
        <p className="mt-2 max-w-md text-muted-foreground font-semibold">
          Eu já imaginava que algum engraçadinho ia tentar acessar uma rota que
          não existe. O que importa tá na home.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/home"
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold transition-colors hover:border-white/25 hover:bg-white/5"
          >
            ← Voltar pra home
          </Link>
          <button
            onClick={() => router.back()}
            className="cursor-pointer px-2 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            ou voltar pra onde eu tava
          </button>
        </div>
      </div>
      <div className="px-4">
        <FooterText />
      </div>
    </PageContainer>
  );
}
