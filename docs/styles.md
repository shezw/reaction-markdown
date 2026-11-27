[中文](styles.md) · [English](styles.en.md)

<!--
    Reaction Markdown
    docs/styles.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# 纸张、字体与笔迹

## 文件样式

```md
<rmd-style rmdid="RMD-20261127-1238-2A2B3C4D" background_style="Dot" background_color="paper-white" ft_default="default" ft_h1="Times New Roman, 16px, #432010" />
```

`background_style` 接受 `None` 纯纸张、`Dot` 网点本、`Sticky` 轻色便签纸、`Grid` 方格纸。`background_color` 取下表的纸色键。纸张纹理与颜色可分别设置。

`ft_default="default"` 继承宿主字体，也可指定字体名。`ft_{tag}` 为单类标签设置字体，例如 `ft_h1`。三段值依次为字体、字号和颜色。应用应为各标签类型提供独立字体设置，缺失值沿用文件默认或宿主设置。

## 标注笔迹

在 `<rmd>` 上写 `pen_type`、`script_type`、`color`。例如 `pen_type="Water" water_opacity="30" script_type="brush" color="gamboge"` 表示用不透明度 30% 的藤黄色水性笔刷背景。

| PenType | 笔触 |
| --- | --- |
| `None` | 标准几何像素 |
| `Solid` | 不透明油性笔触 |
| `Water` | 半透明水性笔触，`water_opacity` 表示不透明度百分比，默认 50，可取 20、30、50、60、80 |
| `Chalk` | 不透明粉状笔触 |

`script_type` 支持 `wave` 波浪线、`underline` 下划线、`strike` 删除线、`brush` 背景刷。笔迹仅影响呈现，例如删除线下的文本仍属于原文。

## 颜色

`color` 可使用下列任一色键或 `rgba(193, 74, 61, 0.5)` 形式，RGB 为 0–255 整数，alpha 为 0–1。纸张色也可作笔色。十六进制列用于精确还原内置色。[版本化色表](../api/0.1.0/colors.json)

### 纸色与共用笔色

| 色键 | 色名 | Hex | 使用场景 |
| --- | --- | --- | --- |
| `paper-white` | 纸白 | `#F6F4EC` | 默认便签、长文本 |
| `mist-gray` | 雾灰 | `#E9E6DF` | 中性记录、归档 |
| `oat` | 燕麦 | `#E6DCCB` | 温和笔记、阅读 |
| `sand` | 沙米 | `#DCCFB8` | 项目规划、沉稳内容 |
| `sage` | 鼠尾草 | `#C9D3C0` | 灵感、轻任务 |
| `olive-gray` | 橄榄灰 | `#A8AE84` | 重点分类、成熟感 |
| `pale-moss` | 淡苔绿 | `#B8C7A1` | 待办、子便签 |
| `sea-salt` | 浅海盐蓝 | `#D6E3EA` | 资料、技术、代码 |
| `mist-blue` | 雾蓝 | `#BFCFDA` | 参考、整理 |
| `slate-blue` | 石板蓝 | `#9FAFBE` | 系统、结构化内容 |
| `apricot` | 柔杏黄 | `#E8D7A8` | 提醒、轻重点 |
| `clay-rose` | 陶土灰粉 | `#C9B4A6` | 备注、情绪、回顾 |

### 附加笔色

| 色键 | 色名 | Hex | 使用场景 |
| --- | --- | --- | --- |
| `gamboge` | 藤黄 | `#E7B93F` | 明亮、温暖，用于重点提示 |
| `cinnabar` | 朱砂 | `#C14A3D` | 强重点，用于警示、关键结论 |
| `vermilion` | 朱磦 | `#E16B3F` | 活跃，用于灵感、标注 |
| `rouge` | 胭脂 | `#B84A62` | 强调情绪，用于主观备注 |
| `dawn-red` | 曙红 | `#D85C72` | 鲜活，用于待处理、提醒 |
| `violet` | 紫 | `#7B5BA7` | 概念、抽象和结构 |
| `ochre` | 赭石 | `#A46B45` | 沉稳，用于历史、背景、资料 |
| `dark-tea` | 焦茶 | `#5B4636` | 深沉，用于删除前提示、旧内容 |
| `jade` | 翡翠 | `#2F9B7C` | 清爽，用于已完成、正向标记 |
| `phthalo-blue` | 酞青蓝 | `#2376B7` | 技术、理性，用于代码、系统 |
| `indigo` | 花青 | `#305E8C` | 冷静、深蓝，用于逻辑、引用 |
| `mineral-green` | 石绿 | `#6BA36D` | 温和，用于任务、分类 |
