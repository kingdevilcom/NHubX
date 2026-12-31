export default function EmberBackdrop({ zIndex = 1 }) {
  return (
    <div aria-hidden="true" className="ember-backdrop" style={{ zIndex }}>
      <span className="ember-field ember-field-a" />
      <span className="ember-field ember-field-b" />
    </div>
  );
}
