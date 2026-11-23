import * as Path from "path";
import TemplateRenderer from "../TemplateRenderer";

describe("CPH template variables", () => {
  const now = new Date(2026, 0, 2, 3, 4, 5);
  const filePath = Path.resolve("练习", "a.cpp");

  it("formats local date and time with leading zeroes", () => {
    expect(TemplateRenderer.render("$date$|$time$|$datetime$", filePath, {}, now)).toBe(
      "2026-01-02|03:04:05|2026-01-02 03:04:05"
    );
  });

  it("preserves the original Unicode title, group and literal dollar sequences", () => {
    const name = "A - 标题 $& $1 $date$ \\ path";
    const problem = { name, group: "AtCoder - ABC 485", url: "https://example.com/?q=$&" };
    expect(TemplateRenderer.render("$name$\n$title$\n$group$\n$url$", filePath, problem, now)).toBe(
      `${name}\n${name}\n${problem.group}\n${problem.url}`
    );
  });

  it("replaces every occurrence without changing unrelated template contents", () => {
    expect(
      TemplateRenderer.render("\r\n$date$ $date$\r\nint main() {}\r\n", filePath, {}, now)
    ).toBe("\r\n2026-01-02 2026-01-02\r\nint main() {}\r\n");
  });

  it("exposes numeric and boolean Companion fields without truncation", () => {
    expect(
      TemplateRenderer.render(
        "$timeLimit$ $memoryLimit$ $interactive$",
        filePath,
        {
          timeLimit: 2000,
          memoryLimit: 0,
          interactive: false
        },
        now
      )
    ).toBe("2000 0 false");
  });

  it("serializes object and array fields as complete JSON", () => {
    expect(
      TemplateRenderer.render(
        "$input$ $tests$",
        filePath,
        {
          input: { type: "stdin" },
          tests: [{ input: "1\n", output: "2\n" }]
        },
        now
      )
    ).toBe('{"type":"stdin"} [{"input":"1\\n","output":"2\\n"}]');
  });

  it("provides useful defaults for local file creation", () => {
    expect(
      TemplateRenderer.render(
        "$name$|$title$|$filename$|$basename$|$filepath$|$url$|$group$|$memoryLimit$|$timeLimit$",
        filePath,
        {},
        now
      )
    ).toBe(`a|a|a.cpp|a|${filePath}||||3000`);
  });

  it("keeps unknown and inherited property names unchanged", () => {
    const template = "$unknown$ $constructor$ $toString$ $__proto__$";
    expect(TemplateRenderer.render(template, filePath, {}, now)).toBe(template);
  });

  it("supports literal dollars and escaped placeholders", () => {
    expect(TemplateRenderer.render("$$ $$date$$ $date$", filePath, {}, now)).toBe(
      "$ $date$ 2026-01-02"
    );
  });
});
