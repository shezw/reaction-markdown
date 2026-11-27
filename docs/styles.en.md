[中文](styles.md) · [English](styles.en.md)

<!--
    Reaction Markdown
    docs/styles.en.md    2026-11-27

     ______     __  __     ______     ______     __     __
    /\  ___\   /\ \_\ \   /\  ___\   /\___  \   /\ \  _ \ \
    \ \___  \  \ \  __ \  \ \  __\   \/_/  /__  \ \ \/ ".\ \
     \/\_____\  \ \_\ \_\  \ \_____\   /\_____\  \ \__/".~\_\
      \/_____/   \/_/\/_/   \/_____/   \/_____/   \/_/   \/_/.com

    @link    : https://github.com/shezw/reaction-markdown
    @author  : shezw
    @email   : hello@shezw.com
-->

# Paper, fonts and ink

## Document styles

```md
<rmd-style rmdid="RMD-20261127-1238-2A2B3C4D" background_style="Dot" background_color="paper-white" ft_default="default" ft_h1="Times New Roman, 16px, #432010" />
```

Set `background_style` to `None` for plain paper, `Dot` for a dot notebook, `Sticky` for a lightly tinted sticky note or `Grid` for graph paper. Select a paper key from the first table for `background_color`. Texture and color are independent.

`ft_default="default"` inherits the host font. A font name selects a specific face. Use `ft_{tag}` to override an individual tag, such as `ft_h1`. The three values specify face, size and color. Apps should offer settings for all tag types and fall back to the file default or host when a value is absent.

## Annotation ink

Set `pen_type`, `script_type` and `color` on `<rmd>`. For example, `pen_type="Water" water_opacity="30" script_type="brush" color="gamboge"` applies a gamboge background stroke at 30% opacity.

| PenType | Stroke |
| --- | --- |
| `None` | Standard geometric pixels |
| `Solid` | Opaque oil-based stroke with texture |
| `Water` | Translucent textured stroke. `water_opacity` is a percentage, default 50, with steps 20, 30, 50, 60 and 80 |
| `Chalk` | Opaque powdery stroke |

Use `wave` for a wavy line, `underline` for an underline, `strike` for a strike-through or `brush` for a background stroke. A struck-through passage remains part of the text.

## Colors

`color` accepts any key below or an RGBA value such as `rgba(193, 74, 61, 0.5)`. RGB channels are integers from 0 to 255 and alpha ranges from 0 to 1. All paper colors are also ink colors. The hex values define the exact palette. [Versioned palette](../api/0.1.0/colors.json)

### Paper and shared ink colors

| Key | Name | Hex | Suggested use |
| --- | --- | --- | --- |
| `paper-white` | Paper white | `#F6F4EC` | Default notes and long text |
| `mist-gray` | Mist gray | `#E9E6DF` | Neutral records and archives |
| `oat` | Oat | `#E6DCCB` | Quiet notes and reading |
| `sand` | Sand | `#DCCFB8` | Plans and considered writing |
| `sage` | Sage | `#C9D3C0` | Ideas and small tasks |
| `olive-gray` | Olive gray | `#A8AE84` | Prominent categories and muted tones |
| `pale-moss` | Pale moss | `#B8C7A1` | To-dos and nested notes |
| `sea-salt` | Sea salt blue | `#D6E3EA` | Reference, engineering and code |
| `mist-blue` | Mist blue | `#BFCFDA` | Reference and organization |
| `slate-blue` | Slate blue | `#9FAFBE` | Systems and structured content |
| `apricot` | Soft apricot | `#E8D7A8` | Reminders and light emphasis |
| `clay-rose` | Clay rose | `#C9B4A6` | Comments, mood and retrospectives |

### Additional ink colors

| Key | Name | Hex | Suggested use |
| --- | --- | --- | --- |
| `gamboge` | Gamboge | `#E7B93F` | Warm, bright highlights |
| `cinnabar` | Cinnabar | `#C14A3D` | Warnings and key conclusions |
| `vermilion` | Vermilion | `#E16B3F` | Lively ideas and annotations |
| `rouge` | Rouge | `#B84A62` | Expressive personal notes |
| `dawn-red` | Dawn red | `#D85C72` | Vivid reminders and pending items |
| `violet` | Violet | `#7B5BA7` | Concepts, abstraction and structure |
| `ochre` | Ochre | `#A46B45` | Historical and background material |
| `dark-tea` | Dark tea | `#5B4636` | Old content and proposed deletions |
| `jade` | Jade | `#2F9B7C` | Completed work and positive marks |
| `phthalo-blue` | Phthalo blue | `#2376B7` | Code and technical systems |
| `indigo` | Indigo | `#305E8C` | Logical relationships and quotes |
| `mineral-green` | Mineral green | `#6BA36D` | Tasks and categories |
