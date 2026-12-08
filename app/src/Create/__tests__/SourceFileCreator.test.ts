import * as fs from "fs";
import * as os from "os";
import * as Path from "path";
import Config from "../../Config/Config";
import SourceFileCreator from "../SourceFileCreator";

const rimraf: { sync(path: string): void } = require("rimraf");

describe("template-driven source creation", () => {
  let directory: string;
  let config: Config;

  beforeEach(() => {
    directory = fs.mkdtempSync(Path.join(os.tmpdir(), "cpb-template-"));
    config = new Config();
    const lang = config.languages.cpp!;
    lang.template = Path.join(directory, "template.cpp");
    fs.writeFileSync(lang.template, "// $name$\n// $url$\n// $timeLimit$\n$filename$\n");
    jest.spyOn(console, "info").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    rimraf.sync(directory);
  });

  it("renders metadata through the public create entry point without prepending headers", () => {
    const filePath = Path.join(directory, "a.cpp");
    SourceFileCreator.create(filePath, config, false, 2000, "https://example.com/a", {
      name: "A - 原始标题"
    });
    expect(fs.readFileSync(filePath, "utf8")).toBe(
      "// A - 原始标题\n// https://example.com/a\n// 2000\na.cpp\n"
    );
  });

  it("renders each file's own name when creating a range", () => {
    SourceFileCreator.create(Path.join(directory, "{a-c}.cpp"), config, false);
    for (const name of ["a", "b", "c"]) {
      expect(fs.readFileSync(Path.join(directory, `${name}.cpp`), "utf8")).toBe(
        `// ${name}\n// \n// 3000\n${name}.cpp\n`
      );
    }
  });

  it("never modifies an existing source file", () => {
    const filePath = Path.join(directory, "a.cpp");
    fs.writeFileSync(filePath, "// 已有解题代码\n");
    fs.unlinkSync(config.languages.cpp!.template);
    SourceFileCreator.create(filePath, config, false);
    expect(fs.readFileSync(filePath, "utf8")).toBe("// 已有解题代码\n");
  });

  it("creates an empty file when no template is configured", () => {
    config.languages.cpp!.template = "";
    const filePath = Path.join(directory, "a.cpp");
    SourceFileCreator.create(filePath, config, false, 2000, "https://example.com/a");
    expect(fs.readFileSync(filePath, "utf8")).toBe("");
  });

  it("leaves a plain template exactly as written", () => {
    const template = "#include <bits/stdc++.h>\r\nint main() {}\r\n";
    fs.writeFileSync(config.languages.cpp!.template, template);
    const filePath = Path.join(directory, "a.cpp");
    SourceFileCreator.create(filePath, config, false);
    expect(fs.readFileSync(filePath, "utf8")).toBe(template);
  });
});
