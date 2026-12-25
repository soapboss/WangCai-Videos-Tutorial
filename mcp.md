# 外部 AI Agent 直连 WangCai · MCP 实操

[在线跟练](https://soapboss.github.io/WangCai-Videos-Tutorial/#mcp) · [返回课程目录](README.md)

<a id="mcp"></a>

## 33　让外部 AI Agent 连上 WangCai

打开你常用的 AI Agent，在它的对话框里发指令，让 WangCai 的画布跟着变化。这四课先用现有素材完成一支四秒有声短片，再练习怎样让 Agent 生成新镜头。

**分清两个窗口**　WangCai 提供项目、画布和媒体工具。外部 Agent 负责理解要求、调用工具和检查结果。下文所有提示词都发给外部 Agent。直连时可以收起 WangCai 右侧的内置对话框。

### 第一步 · 在电脑上准备项目

1. 在电脑上新建文件夹「MCP短片」。下载[跟练包](practice/mcpKit.zip)，把里面的 beacon.mp4 和 bells.wav 直接放在这个文件夹的第一层。不要把两份素材放在不同的项目里。
2. 在 WangCai 首页打开已有项目，选择「MCP短片」。进入画布后保持窗口打开。第一次使用建议让 Agent 客户端和 WangCai 运行在同一台电脑上。
3. 点右上角「设置」，在「通讯」下选 **MCP**，打开「开启 MCP」。点「刷新」，核对连接状态中的项目目录和当前面板。若只显示「首页」，先回到项目再检查。

![开启 MCP 后的服务地址、配置复制按钮与 WangCai Skill](images/mcpSetup.jpg)

### 第二步 · 选一种接法

| 外部客户端支持什么 | 在 WangCai 点哪里 | 在客户端填什么 |
| --- | --- | --- |
| 本地进程 stdio | 复制 stdio 配置 | 原样保留 command 和 args，包括运行信息文件路径 |
| Streamable HTTP | 复制 HTTP 配置 | 原样保留 url 与 headers 中的 Authorization |

在本机可以优先用 stdio。它会连接已经启动的 WangCai。用 HTTP 时，默认地址是 http://127.0.0.1:10588/mcp，端口被占用时会顺延，以页面实际地址为准。远程云端 Agent 的 127.0.0.1 指向它自己的机器，本课请用本地运行的 MCP 客户端。

### 第三步 · 以 Cursor 为例

1. 在电脑上的 Cursor 打开用户级 MCP 配置。macOS 可用「打开文件」并输入 `~/.cursor/mcp.json`，Windows 对应用户目录下的 `.cursor\mcp.json`。如果目录或文件尚未建立，可以新建。
2. 空配置直接粘贴 WangCai 复制出的完整 JSON。已有服务时，只把 `wangcai` 这一项合并进现有 `mcpServers` 对象，保留其他服务。HTTP 与 stdio 选其一。
3. 保存，在 Cursor 的 MCP 服务列表启用或重新连接 wangcai。进入能调用工具的 Agent 对话，确认工具列表能找到 getAppState。若界面要求批准工具调用，先核对服务名和目标项目。

[Cursor 官方 MCP 配置说明](https://cursor.com/docs/mcp)

HTTP 配置结构如下。示例只展示字段，实际使用设置页复制的内容。访问凭证只填在可信客户端的本机配置里，避免粘贴到对话、共享项目或截图中。

```json
{
  "mcpServers": {
    "wangcai": {
      "url": "http://127.0.0.1:10588/mcp",
      "headers": {
        "Authorization": "Bearer <本机访问凭证>"
      }
    }
  }
}
```

**可选的 WangCai Skill**　点「查看 Skill」阅读工具操作说明。支持技能的客户端可用「导出 Skill」，按客户端说明安装。连接是否成功，以下一课的实际工具返回为准。

本组课程依据 macOS 上的 WangCai 2.3.11 编写。外部 MCP 客户端已用 HTTP 完成画布操作与合成，stdio 已读取同一画布。Cursor 配置步骤参考官方文档。

<a id="mcpTarget"></a>

## 34　验证连接，让 Agent 新建一张画布

「已开启」表示 WangCai 开放了 MCP 服务。「1 个界面已连接」表示有一个 WangCai 页面能接收操作。还需要让外部 Agent 实际读一次状态，确认它连到了这个页面。

![连接状态列出 MCP短片 项目和画布面板](images/mcpProject.jpg)

支持 MCP 的客户端自动发送 `initialize`，协商协议版本后发送 `notifications/initialized`，再用 `tools/list` 读取工具及参数格式，用 `tools/call` 执行。自己编写 HTTP 客户端时，若服务返回 Mcp-Session-Id，后续请求须带上它。

### 第一轮 · 只读检查

> 请在外部直接调用 wangcai MCP 的 getAppState，参数为 {}。列出每个连接的项目名、面板、当前画布和已加载画布。找出「MCP短片」，确认目录和画布。再列出是否能调用 getCanvas、addCanvas、addNode、ffprobe、ffmpeg。只读检查，先不要改动项目，不调用 runAgent。若不能调用工具，请明确告诉我卡在哪一步。

在对话的工具记录里展开 getAppState。检查 connections 中的 id、state.directory 和 state.canvasId。面板为 canvas 时就可以继续。刚打开项目时画布 ID 可能暂时为空，等画布加载后再读一次。

如果当前还在首页，可让 Agent 调用 openProject 打开指定目录，重新读取 getAppState，再用 switchCanvas 切到已有画布。

### 第二轮 · 做一次看得见的操作

> 只操作刚才核对的「MCP短片」项目。如果有多个同名项目，先列出完整路径让我选择。用 getCanvas 查询画布列表，检查是否已有「灯塔配音」。没有就调用 addCanvas 创建它，已有就切到它。重新读取当前画布和节点总数，列出可用的视频、音频节点类型。保留已有画布和所有节点。

查看 WangCai 左上角。首次创建后应显示「灯塔配音」，节点数是 0。已存在的画布可能有内容，先看清再继续。Agent 若只给了一份 JSON，追问「请实际调用工具，并回读画布名称和节点数」。

### 看懂一次工具调用

getAppState 用空对象。多数业务工具把操作对象放进 target，具体参数放进 args。以下是新建画布后读取节点类型的结构，尖括号内容由 Agent 从当前会话获取。

```json
{
  "target": {
    "connectionId": "<当前连接的 id>",
    "directory": "<当前项目的绝对路径>",
    "canvasId": "灯塔配音.json"
  },
  "args": { "include": ["nodeTypes"] }
}
```

**切换项目后重新定位**　连接 ID 标识窗口，目录标识项目，画布 ID 标识具体画布。工具可以操作后台画布。若你切到其他项目，先让 Agent 重新读取三项再继续。使用 addCanvas 和节点工具修改画布，避免直接改写画布 JSON。

<a id="mcpFilm"></a>

## 35　让 Agent 合成短片并放回画布

[播放本次通过 MCP 合成的四秒成片](practice/mcpFilm.mp4)

[下载跟练包](practice/mcpKit.zip) · [单独下载灯塔原片](practice/beacon.mp4) · [单独下载钟声](practice/bells.wav)

A 轨是 1280×720 的四秒无声灯塔动画，B 轨是四秒钟声。两轨从零秒同时开始。下面三轮使用 WangCai 的本地媒体工具，外部 Agent 自身的模型用量按客户端设置计算。

### 第三轮 · 先验素材

> 通过 wangcai MCP 检查「MCP短片」项目根目录。用 ffprobe 分别读取 beacon.mp4、bells.wav，报告视频尺寸、帧率、时长、音轨与采样率。检查 mcpFilm.mp4 是否已存在。若缺文件、时长不是四秒或输出已经存在，请停止并报告。只检查，不生成媒体。

预期读到 24 fps 的 H.264 视频、44.1 kHz 的单声道 WAV。若工具找不到文件，先让 Agent 用 workspaceFiles 的 list 核对相对路径。解压时多套一层目录是常见原因。

### 第四轮 · 实际合成

> 直接调用 WangCai 的 ffmpeg 工具。输入依次为 beacon.mp4 和 bells.wav，从零秒同步，取第一个输入的视频和第二个输入的音频。复制原视频流，音频编码为 AAC，时长四秒，开启 faststart，保存到项目根目录 mcpFilm.mp4。禁止覆盖已有文件。完成后用 ffprobe 回读输出，报告实际路径、时长、分辨率和两种编码。只使用这两个素材，不调用生成模型或 runAgent。

如果 Agent 把整段终端命令交给你，可让它按下面的业务参数调用 ffmpeg。这里展示的是本次实测的 **args** 部分，目标目录由上一课的 target 提供。执行前确认输出文件名空闲。

```json
{
  "steps": [
    { "method": "input", "args": ["beacon.mp4"] },
    { "method": "input", "args": ["bells.wav"] },
    {
      "method": "outputOptions",
      "args": [[
        "-map 0:v:0", "-map 1:a:0",
        "-c:v copy", "-c:a aac", "-t 4",
        "-movflags +faststart"
      ]]
    }
  ],
  "operation": { "method": "save", "args": ["mcpFilm.mp4"] }
}
```

### 第五轮 · 把结果摆到眼前

> 在「灯塔配音」画布检查现有节点和输出路径，复用已绑定同一素材的节点。先用 getCanvas 查询 nodeTypes，再用 addNode 补齐两个普通视频节点和一个普通音频节点。依次命名为「原片 · 灯塔」「配乐 · 钟声」「成片 · 四秒」。用 getNodeTools 检查每个节点实际支持的函数，再调用 nodeTools 绑定 beacon.mp4、bells.wav、mcpFilm.mp4。用 moveNodes 只移动这三个节点，横向间隔 520，最后 fitCanvas。用 getCanvasNodes 读取 outputs，逐项报告节点对应的文件。

![原片、配乐与成片三个节点均由外部 MCP 调用创建并绑定](images/mcpCanvas.jpg)

本次普通视频节点提供 node:setVideo，音频节点提供 node:setAudio。它们需要 path 与 mimeType，视频填 video/mp4，钟声填 audio/wav。切换插件版本后先查实际函数。

**验收**　播放左边的原片，应当无声。播放中间的音频，能听到钟声。再播放右边的成片，确认光束运动时有钟声。最后在文件夹独立打开成片。本次回读为 4.000 秒、1280×720、H.264 和 AAC。

示例中 nodeTools 的业务参数如下。把 nodeId 换成 addNode 返回的实际 ID。

```json
{
  "nodeId": "<成片节点 ID>",
  "name": "node:setVideo",
  "args": { "path": "mcpFilm.mp4", "mimeType": "video/mp4" }
}
```

<a id="mcpDirector"></a>

## 36　从一句话制作新镜头，接回小说短片

现在把任务换成《回信》第四镜。下载[小说跟剪包](practice/replyKit.zip)，解压后在 WangCai 打开里面的 reply 文件夹。准备好图片参考 reply4.jpg 和原片 S04.mp4。前面已经有一版成片，这次只替换空海镜头。

![《回信》第四镜的构图参考，保留空海面](images/reply4.jpg)

### 先让 Agent 搭好生成节点

> 重新调用 getAppState 核对 reply 项目。新建或复用「空海试镜」画布。读取实际 nodeTypes，创建普通图片节点与视频生成节点，按节点函数加载 reply4.jpg。通过 getCanvasNodes 查询 ports，确认端口类型兼容后使用 connectNodes 连线。通过 getNodeTools 查看可用配置和生成函数，读取当前支持的参考图模型、比例、分辨率与时长。先报告选项和可见报价，若查不到价格就说明未知。停在提交前。

这一轮需要 WangCai 里有可用的视频模型。外部 Agent 的文本模型负责操作工具，视频节点用的是 WangCai 中选定的视频服务。先在画布确认图片确实进入视频节点。

### 再单独生成一条

> 使用刚确认的模型，只生成一条 16:9、4 秒的候选镜头。若规格不可用先停下。提示词为「保持水平海平线，只有水纹轻轻移动，远山和暮色保持稳定，整段空海，无船、无人、无灯光信号、无切镜」。用节点实际支持的状态查询函数跟踪任务，成功后返回输出路径与实测时长。超时先查原任务，不重复提交。

检查第 12–16 秒的留白。若船提前出现，观众会过早知道父亲平安。保留原片，直到新镜头通过检查。这一段是生成练习，本次实测使用现成素材完成了第 35 课。

### 最后替换并合成

> 保留原有六镜。检查新片与 S01 至 S06 的规格，必要时把候选片另存为 1280×720、24 fps、4 秒。将新片放在第 4 位，其他镜头顺序不变。通过 WangCai 的 ffmpeg 工具硬切顺接，并从零秒加入 score.wav，输出新的 replyAlt.mp4。再用 ffprobe 核实 24 秒和音视频轨，绑定到新的普通视频节点。若同名文件已存在先询问。

这里得到的是带配乐的试剪版。按第 31–32 课补上字幕，再与原版比较。若没有可用的视频模型，直接用 S04.mp4 练习整套拼接即可。

**换成真人白模预演**　用第 24 课导出的白模视频作为节奏参考，让 Agent 先读时长，按拍摄表逐镜核对走位和机位。修改白模前用 getNodeTools 查看开放的动作，未开放的操作在导演台完成。

### 出错时从哪一层查

| 现象 | 下一步 |
| --- | --- |
| 工具列表没有 wangcai | 检查配置层级、客户端是否启用服务，保存后重连 |
| HTTP 返回 401 | 从目标实例重新复制 HTTP 配置，检查 Authorization 请求头 |
| stdio 启动后断开 | 先启动 WangCai，开启 MCP，再复制当前实例的 stdio 配置 |
| 能读文件却找不到画布 | 保持窗口打开，进入项目，重新读 getAppState |
| 没有 ffmpeg 或 ffprobe | 在插件市场检查 FFmpeg 工具是否安装和启用，再刷新外部工具列表 |
| 文件已生成但画布空白 | 核对 canvasId，检查节点是否绑定输出，再调用 fitCanvas |
| 任务显示已开始 | 查询节点状态和输出路径，确认完成后再剪辑 |

**收工**　确认成片已保存，再到「设置 → MCP」关闭开关。关闭时会取消正在进行的控制调用。下一次打开项目后，先确认实际端口和当前画布。
