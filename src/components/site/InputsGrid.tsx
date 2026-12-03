import { Reveal } from './Reveal';

const INPUTS = [
  { name: 'Photo', how: 'Camera or gallery', body: 'A printed quotation or a photo on your phone.' },
  { name: 'PDF', how: 'Upload', body: 'A proforma invoice or quotation sheet.' },
  { name: 'WhatsApp message', how: 'Paste', body: 'Copy and paste the supplier’s message directly.' },
  { name: 'Screenshot', how: 'Any app', body: 'An Alibaba chat, email or spreadsheet containing the quotation.' },
];

export function InputsGrid() {
  return (
    <section className="page section" id="inputs">
      <Reveal>
        <div className="centered">
          <span className="eyebrow">What it reads</span>
          <h2 className="head" style={{ maxWidth: '20ch', marginInline: 'auto' }}>
            Whatever the supplier sent you
          </h2>
        </div>
      </Reveal>

      <div className="cards">
        {INPUTS.map((input, i) => (
          <Reveal key={input.name} delay={i * 60}>
            <div className="card" style={{ minHeight: 200 }}>
              <div>
                <div style={{ marginBottom: 16 }}>
                  <span className="badge">
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)' }} />
                    {input.how}
                  </span>
                </div>
                <h3 className="card-title" style={{ marginBottom: 8 }}>
                  {input.name}
                </h3>
                <p className="small" style={{ margin: 0, lineHeight: 1.5 }}>
                  {input.body}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
