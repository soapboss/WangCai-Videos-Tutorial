"""Run python3 build.py with markdown-it-py==3.0.0 after updating the Markdown courses."""
from pathlib import Path
import re
from markdown_it import MarkdownIt

parser = MarkdownIt().enable("table")
articles = []
for source in ("README.md", "advanced.md", "liveAction.md", "novel.md", "mcp.md"):
    content = Path(source).read_text(encoding="utf-8")
    sections = re.split(r'<a id="(\w+)"></a>', content)
    for key, body in zip(sections[1::2], sections[2::2]):
        title, body = body.strip().split("\n", 1)
        number, title = title.removeprefix("## ").split("　", 1)
        assert int(number) == len(articles) + 1
        body = body.split("[回到第一课]")[0]
        html = parser.render(body.rstrip("-\n ")).replace("<img ", '<img loading="lazy" ')
        articles.append(f'<article id="{key}" hidden>\n<h1>{title}</h1>\n{html}</article>')

index = Path("index.html")
start, rest = index.read_text(encoding="utf-8").split("<!-- lessons -->")
end = rest.split("<!-- end lessons -->")[1]
index.write_text(start + "<!-- lessons -->\n" + "\n".join(articles) + "\n<!-- end lessons -->" + end, encoding="utf-8")
