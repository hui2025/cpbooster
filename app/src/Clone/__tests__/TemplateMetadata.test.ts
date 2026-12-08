import * as fs from "fs";
import * as http from "http";
import * as os from "os";
import * as Path from "path";
import { AddressInfo } from "net";
import Config from "../../Config/Config";
import CCServer from "../CCServer";

const rimraf: { sync(path: string): void } = require("rimraf");

describe("Companion template metadata", () => {
  it("keeps the full title and group before normalizing the output filename", async () => {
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
            name: "A - 标题 With Spaces",
            group: "AtCoder - ABC 485",
            url: "https://example.com/a",
            timeLimit: 2000,
            memoryLimit: 1024,
            tests: []
          })
        );
      });
      const source = fs.readdirSync(companion.contestPath).find((file) => file.endsWith(".cpp"))!;
      expect(source).not.toBe("A - 标题 With Spaces.cpp");
      expect(fs.readFileSync(Path.join(companion.contestPath, source), "utf8")).toBe(
        "A - 标题 With Spaces\nAtCoder - ABC 485\nhttps://example.com/a\n1024\n"
      );
    } finally {
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve()))
      );
      rimraf.sync(directory);
    }
  });
});
