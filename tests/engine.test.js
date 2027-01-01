import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluate } from "../src/engine.js";

describe("regex válida", () => {
  it("encontra a primeira ocorrência de um padrão literal", () => {
    const result = evaluate({ pattern: "abc", flags: "", text: "xxabc yy" });

    assert.equal(result.ok, true);
    assert.equal(result.matched, true);
    assert.equal(result.matches.length, 1);
    assert.equal(result.matches[0].value, "abc");
    assert.equal(result.matches[0].index, 2);
  });
});

describe("regex inválida", () => {
  it("trata grupo não terminado sem lançar exceção", () => {
    const result = evaluate({ pattern: "(", flags: "", text: "abc" });

    assert.equal(result.ok, false);
    assert.equal(result.matched, false);
    assert.deepEqual(result.matches, []);
    assert.match(result.error, /Expressão regular inválida/);
    assert.match(result.error, /Unterminated group|grupo/i);
  });

  it("trata classe de caracteres não terminada com mensagem clara", () => {
    const result = evaluate({ pattern: "[", flags: "", text: "abc" });

    assert.equal(result.ok, false);
    assert.match(result.error, /Expressão regular inválida/);
    assert.match(result.error, /Unterminated character class/);
  });
});

describe("flags", () => {
  it("g encontra todas as ocorrências", () => {
    const result = evaluate({ pattern: "a", flags: "g", text: "banana" });

    assert.equal(result.ok, true);
    assert.deepEqual(
      result.matches.map((match) => match.index),
      [1, 3, 5],
    );
  });

  it("i ignora maiúsculas e minúsculas", () => {
    const result = evaluate({ pattern: "abc", flags: "i", text: "xxABC" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "ABC");
  });

  it("m faz ^ casar no início de cada linha", () => {
    const result = evaluate({ pattern: "^b", flags: "m", text: "a\nb" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "b");
    assert.equal(result.matches[0].index, 2);
  });

  it("s faz o ponto casar quebra de linha", () => {
    const result = evaluate({ pattern: "a.b", flags: "s", text: "a\nb" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "a\nb");
  });

  it("u interpreta escape de ponto de código", () => {
    const result = evaluate({
      pattern: "\\u{1F600}",
      flags: "u",
      text: "😀",
    });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "😀");
  });

  it("y exige casamento na posição lastIndex", () => {
    const miss = evaluate({ pattern: "a", flags: "y", text: "ba" });
    const hit = evaluate({ pattern: "a", flags: "y", text: "ab" });

    assert.equal(miss.ok, true);
    assert.equal(miss.matched, false);
    assert.equal(hit.ok, true);
    assert.equal(hit.matches[0].value, "a");
    assert.equal(hit.matches[0].index, 0);
  });

  it("rejeita flag inválida com mensagem clara", () => {
    const result = evaluate({ pattern: "a", flags: "z", text: "a" });

    assert.equal(result.ok, false);
    assert.equal(
      result.error,
      'Flag inválida: "z". Flags permitidas: d, g, i, m, s, u, v, y.',
    );
  });

  it("rejeita flag duplicada com mensagem clara", () => {
    const result = evaluate({ pattern: "a", flags: "gg", text: "a" });

    assert.equal(result.ok, false);
    assert.equal(result.error, 'Flag duplicada: "g".');
  });
});

describe("grupos de captura", () => {
  it("expõe grupos numerados", () => {
    const result = evaluate({
      pattern: "(\\d{2})/(\\d{2})",
      flags: "",
      text: "31/12",
    });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "31/12");
    assert.deepEqual(result.matches[0].groups, [
      { index: 1, value: "31" },
      { index: 2, value: "12" },
    ]);
  });

  it("expõe grupos nomeados", () => {
    const result = evaluate({
      pattern: "(?<year>\\d{4})-(?<month>\\d{2})",
      flags: "",
      text: "2027-01",
    });

    assert.equal(result.ok, true);
    assert.deepEqual(result.matches[0].named, { year: "2027", month: "01" });
  });

  it("expõe grupos aninhados", () => {
    const result = evaluate({ pattern: "((a)(b)c)", flags: "", text: "abc" });

    assert.equal(result.ok, true);
    assert.deepEqual(result.matches[0].groups, [
      { index: 1, value: "abc" },
      { index: 2, value: "a" },
      { index: 3, value: "b" },
    ]);
  });

  it("marca grupo opcional não casado como null", () => {
    const result = evaluate({ pattern: "a(b)?c", flags: "", text: "ac" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "ac");
    assert.deepEqual(result.matches[0].groups, [{ index: 1, value: null }]);
  });
});

describe("texto e padrão vazios", () => {
  it("texto vazio não casa com padrão a", () => {
    const result = evaluate({ pattern: "a", flags: "", text: "" });

    assert.equal(result.ok, true);
    assert.equal(result.matched, false);
    assert.deepEqual(result.matches, []);
  });

  it("texto vazio casa com ^$", () => {
    const result = evaluate({ pattern: "^$", flags: "", text: "" });

    assert.equal(result.ok, true);
    assert.equal(result.matched, true);
    assert.equal(result.matches[0].value, "");
    assert.equal(result.matches[0].index, 0);
  });

  it("padrão vazio é válido e casa a string vazia em cada posição com g", () => {
    const result = evaluate({ pattern: "", flags: "g", text: "ab" });

    assert.equal(result.ok, true);
    assert.deepEqual(
      result.matches.map((match) => ({ index: match.index, value: match.value })),
      [
        { index: 0, value: "" },
        { index: 1, value: "" },
        { index: 2, value: "" },
      ],
    );
  });
});

describe("unicode", () => {
  it("casa letras acentuadas", () => {
    const result = evaluate({ pattern: "café", flags: "", text: "um café" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "café");
    assert.equal(result.matches[0].index, 3);
  });

  it("sem a flag u, o ponto casa só uma unidade UTF-16 do emoji", () => {
    const result = evaluate({ pattern: ".", flags: "", text: "😀" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value.length, 1);
    assert.notEqual(result.matches[0].value, "😀");
  });

  it("com a flag u, o ponto casa o emoji inteiro", () => {
    const result = evaluate({ pattern: ".", flags: "u", text: "😀" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "😀");
  });

  it("\\u{...} sem u é tratado como texto literal", () => {
    const result = evaluate({
      pattern: "\\u{1F600}",
      flags: "",
      text: "u{1F600}",
    });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "u{1F600}");
  });

  it("\\p{L} com u casa letra acentuada", () => {
    const result = evaluate({ pattern: "\\p{L}", flags: "u", text: "á" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "á");
  });

  it("\\p{L} sem u casa o texto literal p{L}", () => {
    const result = evaluate({ pattern: "\\p{L}", flags: "", text: "p{L}" });

    assert.equal(result.ok, true);
    assert.equal(result.matches[0].value, "p{L}");
  });
});
