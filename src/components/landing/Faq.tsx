import { useEffect, useRef, useState } from 'react';
import { faqItems } from './faqData';

type FaqItemProps = (typeof faqItems)[number];

function FaqItem({ question, answers }: FaqItemProps) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        if (closeTimer.current === undefined) setExpanded(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function toggle() {
    if (!open) {
      setOpen(true);
      return;
    }

    if (closeTimer.current !== undefined) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
      setExpanded(true);
      return;
    }

    setExpanded(false);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpen(false);
      return;
    }

    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      closeTimer.current = undefined;
    }, 350);
  }

  return (
    <details className={`faq__item${expanded ? ' is-expanded' : ''}`} open={open}>
      <summary onClick={(event) => { event.preventDefault(); toggle(); }}>{question}</summary>
      <div className="faq__collapse">
        <div className="faq__collapse-inner">
          <div className="faq__answer">
            {answers.map((answer) => <p key={answer}>{answer}</p>)}
          </div>
        </div>
      </div>
    </details>
  );
}

export default function Faq() {
  return (
    <section className="section">
      <div className="container">
        <h2 className="section__title reveal">Часті запитання</h2>
        <p className="section__lead reveal">Все, що батьки питають найчастіше</p>
        <div className="faq">
          {faqItems.map((item) => <div className="reveal" key={item.question}><FaqItem {...item} /></div>)}
        </div>
      </div>
    </section>
  );
}
