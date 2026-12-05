import { pripravKreditMail } from '@/lib/kredit-zprava';

export default function EmailKreditPage() {
  const mail = pripravKreditMail({
    email: 'eva@seznam.cz',
    jmeno: 'Eva',
    kamarad: 'Anna',
    castka: 300,
    platnostDo: '2028-06-30',
    jazyk: 'cs',
    tajnyKlic: 'ukazka',
    testMode: false,
  });
  if (!mail) {
    return <main>E-mail se nesložil.</main>;
  }
  return (
    <main style={{ margin: 0, background: '#16130f' }}>
      <p
        style={{
          margin: 0,
          padding: '12px 16px',
          color: '#f3ead7',
          fontFamily: 'Georgia, serif',
          fontSize: 15,
        }}
      >
        {mail.predmet}
      </p>
      <iframe
        title={mail.predmet}
        srcDoc={mail.html}
        style={{ width: 375, height: 720, border: 0, display: 'block' }}
      />
    </main>
  );
}
