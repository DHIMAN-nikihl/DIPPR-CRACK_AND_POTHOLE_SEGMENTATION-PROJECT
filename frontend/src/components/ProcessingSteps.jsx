export default function ProcessingSteps({ steps }) {
  if (!steps?.length) return null;
  return (
    <section className="panel" aria-labelledby="steps-h">
      <h2 id="steps-h">Processing steps</h2>
      <ol className="steps">
        {steps.map((s) => (
          <li key={s.name}>
            <img src={s.url} alt={`${s.name} step`} />
            <span>{s.name}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
