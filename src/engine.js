const ALLOWED_FLAGS = ["d", "g", "i", "m", "s", "u", "v", "y"];

function fail(error) {
  return { ok: false, error, matched: false, matches: [] };
}

export function parseFlags(flags) {
  const value = flags ?? "";

  if (typeof value !== "string") {
    return { ok: false, error: "As flags devem ser um texto." };
  }

  const seen = new Set();

  for (const flag of value) {
    if (!ALLOWED_FLAGS.includes(flag)) {
      return {
        ok: false,
        error: `Flag inválida: "${flag}". Flags permitidas: ${ALLOWED_FLAGS.join(", ")}.`,
      };
    }

    if (seen.has(flag)) {
      return { ok: false, error: `Flag duplicada: "${flag}".` };
    }

    seen.add(flag);
  }

  return { ok: true, flags: value };
}

export function compileRegex(pattern, flags = "") {
  if (typeof pattern !== "string") {
    return { ok: false, error: "O padrão deve ser um texto." };
  }

  const parsed = parseFlags(flags);
  if (!parsed.ok) {
    return parsed;
  }

  try {
    return { ok: true, regex: new RegExp(pattern, parsed.flags) };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { ok: false, error: `Expressão regular inválida: ${detail}` };
  }
}

function serializeMatch(match) {
  const groups = [];

  for (let index = 1; index < match.length; index += 1) {
    groups.push({
      index,
      value: match[index] === undefined ? null : match[index],
    });
  }

  const named = {};
  if (match.groups) {
    for (const [name, value] of Object.entries(match.groups)) {
      named[name] = value === undefined ? null : value;
    }
  }

  return {
    value: match[0],
    index: match.index,
    groups,
    named,
  };
}

export function evaluate({ pattern, flags = "", text } = {}) {
  if (typeof text !== "string") {
    return fail("O texto de teste deve ser um texto.");
  }

  const compiled = compileRegex(pattern, flags);
  if (!compiled.ok) {
    return fail(compiled.error);
  }

  const regex = compiled.regex;
  const matches = [];

  try {
    if (regex.global) {
      for (const match of text.matchAll(regex)) {
        matches.push(serializeMatch(match));
      }
    } else {
      const match = regex.exec(text);
      if (match) {
        matches.push(serializeMatch(match));
      }
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return fail(`Falha ao executar a expressão: ${detail}`);
  }

  return {
    ok: true,
    error: null,
    matched: matches.length > 0,
    matches,
  };
}

export { ALLOWED_FLAGS };
