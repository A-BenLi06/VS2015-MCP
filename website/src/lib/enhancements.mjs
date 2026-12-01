const codeLabels = {
  ps1: 'PowerShell',
  powershell: 'PowerShell',
  shell: 'Shell',
  bash: 'Bash',
  bat: 'Batch',
  cmd: '命令提示符',
  json: 'JSON',
  text: '文本',
  xml: 'XML',
  csharp: 'C#',
};

async function copyText(text) {
  if (!navigator.clipboard) throw new Error('Clipboard unavailable');
  await navigator.clipboard.writeText(text);
}

export function enhanceDocs() {
  for (const code of document.querySelectorAll('.prose pre > code')) {
    const pre = code.parentElement;
    const language = [...code.classList].find((name) => name.startsWith('language-'))?.slice(9);
    const figure = document.createElement('div');
    figure.className = 'code-box';
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const label = document.createElement('span');
    label.textContent = codeLabels[language] || language || '代码';
    const action = document.createElement('button');
    action.type = 'button';
    action.textContent = '复制';
    const status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    let reset;
    action.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await copyText(code.textContent);
        action.textContent = '已复制';
        status.textContent = '代码已复制到剪贴板';
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        action.textContent = '已选中代码';
        status.textContent = '请使用键盘复制选中的代码';
      }
      reset = window.setTimeout(() => {
        action.textContent = '复制';
        status.textContent = '';
      }, 2000);
    });
    toolbar.append(label, action, status);
    pre.before(figure);
    figure.append(toolbar, pre);
  }
  for (const table of document.querySelectorAll('.prose table:not(.table-scroll table)')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', '文档表格');
    table.before(wrapper);
    wrapper.append(table);
  }

  const menu = document.querySelector('.docs-sidebar details');
  const wide = window.matchMedia('(min-width: 761px)');
  const syncMenu = () => { menu.open = wide.matches; };
  syncMenu();
  wide.addEventListener('change', syncMenu);
}

export function enableToolFilter() {
  const filter = document.querySelector('[data-tool-filter]');
  const input = filter.querySelector('input');
  const status = filter.querySelector('[role="status"]');
  const rows = [...document.querySelectorAll('[data-tool-row]')].map((element) => ({
    element,
    names: [...element.querySelectorAll('code')],
    description: element.lastElementChild.textContent.toLowerCase(),
  }));
  const total = rows.reduce((count, { names }) => count + names.length, 0);

  const update = () => {
    const keywords = input.value.trim().toLowerCase().split(/\s+/u).filter(Boolean);
    let shown = 0;
    for (const { element, names, description } of rows) {
      let matches = 0;
      for (const name of names) {
        const searchable = `${name.textContent} ${description}`;
        name.hidden = !keywords.every((word) => searchable.includes(word));
        if (!name.hidden) matches++;
      }
      element.hidden = matches === 0;
      shown += matches;
    }
    status.textContent = shown ? `显示 ${shown} / ${total} 项工具` : '没有找到匹配的工具。';
  };
  input.addEventListener('input', update);
  update();
  filter.hidden = false;
}
