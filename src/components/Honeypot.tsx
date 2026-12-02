'use client';

/**
 * Hidden anti-bot field for the public forms. People never see it (it is off
 * screen, out of the tab order and hidden from assistive technology); form
 * bots tend to fill every input, and the API refuses such requests.
 */
export default function Honeypot({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ position: 'absolute', left: '-10000px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}
    >
      <label>
        Atstāj šo lauku tukšu
        <input
          type="text"
          name="drs_hp"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}
