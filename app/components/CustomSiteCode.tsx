import { parseCustomCode, type CustomAttrMap } from '../lib/custom-code';

function attrProps(attrs: CustomAttrMap) {
  return attrs as Record<string, string | boolean>;
}

export function CustomCodeHead({ html }: { html: string }) {
  const parsed = parseCustomCode(html);
  if (
    parsed.metas.length === 0 &&
    parsed.links.length === 0 &&
    parsed.styles.length === 0 &&
    parsed.scripts.length === 0
  ) {
    return null;
  }

  return (
    <>
      {parsed.metas.map((attrs, index) => (
        <meta key={`custom-meta-${index}`} {...attrProps(attrs)} />
      ))}
      {parsed.links.map((attrs, index) => (
        <link key={`custom-link-${index}`} {...attrProps(attrs)} />
      ))}
      {parsed.styles.map((css, index) => (
        <style key={`custom-style-${index}`} dangerouslySetInnerHTML={{ __html: css }} />
      ))}
      {parsed.scripts.map((script, index) =>
        typeof script.attrs.src === 'string' ? (
          <script key={`custom-head-script-${index}`} {...attrProps(script.attrs)} />
        ) : (
          <script
            key={`custom-head-script-${index}`}
            {...attrProps(script.attrs)}
            dangerouslySetInnerHTML={{ __html: script.content }}
          />
        ),
      )}
    </>
  );
}

export function CustomCodeBody({ html, slot }: { html: string; slot: 'header' | 'footer' }) {
  const parsed = parseCustomCode(html);
  const scripts = slot === 'footer' ? parsed.scripts : [];
  const metas = slot === 'footer' ? parsed.metas : [];
  const links = slot === 'footer' ? parsed.links : [];
  const styles = slot === 'footer' ? parsed.styles : [];
  const bodyHtml = parsed.bodyHtml;

  if (
    !bodyHtml &&
    scripts.length === 0 &&
    metas.length === 0 &&
    links.length === 0 &&
    styles.length === 0
  ) {
    return null;
  }

  return (
    <>
      {metas.map((attrs, index) => (
        <meta key={`custom-${slot}-meta-${index}`} {...attrProps(attrs)} />
      ))}
      {links.map((attrs, index) => (
        <link key={`custom-${slot}-link-${index}`} {...attrProps(attrs)} />
      ))}
      {styles.map((css, index) => (
        <style
          key={`custom-${slot}-style-${index}`}
          dangerouslySetInnerHTML={{ __html: css }}
        />
      ))}
      {bodyHtml ? (
        <div
          data-custom-code={slot}
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
          suppressHydrationWarning
        />
      ) : null}
      {scripts.map((script, index) =>
        typeof script.attrs.src === 'string' ? (
          <script key={`custom-${slot}-script-${index}`} {...attrProps(script.attrs)} />
        ) : (
          <script
            key={`custom-${slot}-script-${index}`}
            {...attrProps(script.attrs)}
            dangerouslySetInnerHTML={{ __html: script.content }}
          />
        ),
      )}
    </>
  );
}
