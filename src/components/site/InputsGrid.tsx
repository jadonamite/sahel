import { Reveal } from './Reveal';

const INPUTS = [
  { name: 'Photo of the quote', how: 'Camera or gallery', body: 'A phone photo of a printed or on-screen quote.' },
  { name: 'PDF proforma', how: 'Upload the file', body: 'The proforma invoice or quotation sheet the supplier attached, one page or several.' },
  { name: 'WhatsApp message', how: 'Paste the text', body: 'Copy the supplier’s message and paste it in, prices and model numbers included.' },
  { name: 'Screenshot', how: 'From any app', body: 'An Alibaba chat, an email or a spreadsheet, captured on your phone.' },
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
          <p className="lede measure" style={{ marginTop: 16 }}>
            Suppliers send quotes in all sorts of shapes. Sahel reads the common ones.
          </p>
        </div>
      </Reveal>

      <div className="cards">
        {INPUTS.map((input, i) => (
          <Reveal key={input.name} delay={i * 60}>
            <div className="card" style={{ minHeight: 240 }}>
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
              <div
                className="small"
                style={{
                  marginTop: 24,
                  paddingTop: 12,
                  borderTop: '1px solid var(--hairline)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 13,
                }}
              >
                <span>You confirm every line</span>
                <span style={{ color: 'var(--accent-ink)', fontWeight: 600 }} aria-hidden>
                  ✓
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
