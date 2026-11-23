# 模板变量

源文件内容完全由 `languages.<语言>.template` 指定的模板决定。创建文件时替换 CPH 风格的 `$变量名$`；不再自动添加 `time-limit`、`problem-url` 或其他文件头。未配置模板时创建空文件；已有文件不会覆盖。

| 变量 | 含义 |
| --- | --- |
| `$date$` | 本机日期，`YYYY-MM-DD` |
| `$time$` | 本机时间，`HH:MM:SS` |
| `$datetime$` | 本机日期与时间，`YYYY-MM-DD HH:MM:SS` |
| `$name$`、`$title$` | 原始题目标题，保留空格、中文和标点；本地创建时回退为不带扩展名的文件名 |
| `$url$` | 题目链接，缺失时为空 |
| `$group$` | 原始比赛或题组名称，缺失时为空 |
| `$timeLimit$` | 时间限制，单位毫秒；本地创建默认 `3000` |
| `$memoryLimit$` | 内存限制，单位 MB；缺失时为空 |
| `$filename$` | 源文件名，包含扩展名 |
| `$basename$` | 源文件名，不包含扩展名 |
| `$filepath$` | 源文件绝对路径 |

此外，可直接使用 Competitive Companion JSON 中的其他顶层字段，例如 `$interactive$`、`$testType$`。数值和布尔值完整输出，对象和数组输出为 JSON。未知变量原样保留；同一个变量的所有出现位置都会替换。替换值不会被再次当作模板处理。使用 `$$` 输出字面量 `$`，例如 `$$date$$` 输出 `$date$`。

## C++ 模板示例

```cpp
// TODO $date$
// TAG #1
// $title$
// time-limit: $timeLimit$
// problem-url: $url$
// Created: $datetime$
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    return 0;
}
```

`cpb create` 和 `cpb clone` 共用渲染逻辑。原版测试器仍通过 `time-limit:` 注释读取时间限制；提交功能仍通过 `problem-url:` 注释读取 URL。需要这些功能时，在模板中保留示例里的两行，也可以自行调整它们的位置。若省略 `time-limit:`，测试器使用默认 3000 毫秒；若省略 `problem-url:`，提交时需显式提供 URL。

日期和时间来自运行 cpb 的机器本地时区，单个文件内所有日期时间变量使用同一时间点。
