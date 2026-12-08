import * as fs from "fs";
import * as http from "http";
import * as os from "os";
import * as Path from "path";
import { AddressInfo } from "net";
import Config from "../../Config/Config";
import Tester from "../../Test/TesterFactory/Tester";
import CCServer from "../CCServer";

const rimraf: { sync(path: string): void } = require("rimraf");

describe("Companion template metadata", () => {
  it.each([
    ["A - 标题 With Spaces", "AtCoder - ABC 485", "AWithSpaces.cpp"],
    ["A. Watermelon", "Codeforces - Codeforces Beta Round #4", "A_Watermelon.cpp"]
  ])("keeps metadata and uses one output path for %s", async (name, group, filename) => {
    const directory = fs.mkdtempSync(Path.join(os.tmpdir(), "cpb-companion-"));
    const config = new Config();
    config.contestsDirectory = directory;
    config.createContestPlatformDirectory = false;
    config.languages.cpp!.template = Path.join(directory, "template.cpp");
    fs.writeFileSync(config.languages.cpp!.template, "$title$\n$group$\n$url$\n$memoryLimit$\n");
    const companion = new CCServer(config);
    const server = companion.app.listen(0, "127.0.0.1");
    try {
      await new Promise<void>((resolve) => server.once("listening", resolve));
      const port = (server.address() as AddressInfo).port;
      await new Promise<void>((resolve, reject) => {
        const request = http.request(
          {
            hostname: "127.0.0.1",
            port,
            path: "/",
            method: "POST",
            headers: { "Content-Type": "application/json" }
          },
          (response) => {
            response.resume();
            response.on("end", resolve);
            response.on("error", reject);
          }
        );
        request.on("error", reject);
        request.end(
          JSON.stringify({
            name,
            group,
            url: "https://example.com/a",
            timeLimit: 2000,
            memoryLimit: 1024,
            tests: [{ input: "8\n", output: "YES\n" }]
          })
        );
      });
      const source = Path.join(companion.contestPath, filename);
      expect(companion.sourceFiles).toEqual([source]);
      expect(fs.readFileSync(Tester.getInputPath(source, 1), "utf8")).toBe("8\n");
      expect(fs.readFileSync(Tester.getAnswerPath(source, 1), "utf8")).toBe("YES\n");
      expect(fs.readFileSync(source, "utf8")).toBe(
        `${name}\n${group}\nhttps://example.com/a\n1024\n`
      );
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve()))
      );
      rimraf.sync(directory);
    }
  });
});
