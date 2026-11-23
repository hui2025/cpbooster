import * as Path from "path";
import ProblemData from "../Types/ProblemData";

/** 按 CPH 的 $variable$ 格式替换模板；文件布局完全由模板决定。 */
export default class TemplateRenderer {
  static render(
    template: string,
    filePath: string,
    problem: Partial<ProblemData> = {},
    now = new Date()
  ): string {
    const pad = (value: number): string => (value < 10 ? "0" : "") + value;
    // 使用本机日期、时间；不使用会转为 UTC 的 toISOString()。
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const filename = Path.basename(filePath);
    const basename = Path.basename(filePath, Path.extname(filePath));
    const values: Record<string, unknown> = {
      ...problem,
      name: problem.name || basename,
      title: problem.name || basename,
      url: problem.url || "",
      group: problem.group || "",
      timeLimit: problem.timeLimit === undefined ? 3000 : problem.timeLimit,
      memoryLimit: problem.memoryLimit === undefined ? "" : problem.memoryLimit,
      date,
      time,
      datetime: `${date} ${time}`,
      filename,
      basename,
      filepath: Path.resolve(filePath)
    };

    // 一次扫描替换所有出现位置。回调返回原值，避免 $&、$1 等被再次解释。
    // $$ 表示一个字面量 $；未知变量保留，方便发现拼写错误。
    return template.replace(/\$\$|\$([A-Za-z_][A-Za-z0-9_]*)\$/g, (match, key: string) => {
      if (match === "$$") return "$";
      if (!Object.prototype.hasOwnProperty.call(values, key)) return match;
      const value = values[key];
      if (value === undefined || value === null) return "";
      if (typeof value === "object") return JSON.stringify(value);
      return String(value);
    });
  }
}
