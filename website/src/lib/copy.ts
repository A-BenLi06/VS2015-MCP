const labels: Record<string, string> = {
  powershell: 'PowerShell', ps1: 'PowerShell', json: 'JSON', shell: 'Shell', xml: 'XML', csharp: 'C#',
};

export function enhanceCode() {
  for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;
    const figure = document.createElement('figure');
    figure.className = 'editor';
    const toolbar = document.createElement('figcaption');
    toolbar.className = 'editor-title';
    const label = document.createElement('span');
    const language = pre.dataset.language ?? [...code.classList].find((name) => name.startsWith('language-'))?.slice(9);
    label.textContent = language ? labels[language] || language : '代码';
    const action = document.createElement('button');
    action.type = 'button';
    action.textContent = '复制';
    const status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    let timer: number | undefined;
    action.addEventListener('click', async () => {
      window.clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent ?? '');
        action.textContent = '已复制';
        status.textContent = '代码已复制到剪贴板';
      } catch {
        const selection = window.getSelection();
        if (!selection) return;
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        action.textContent = '已选中';
        status.textContent = '请使用键盘复制选中的代码';
      }
      timer = window.setTimeout(() => {
        action.textContent = '复制';
        status.textContent = '';
      }, 2000);
    });
    toolbar.append(label, action, status);
    pre.before(figure);
    figure.append(toolbar, pre);
  }

  for (const table of document.querySelectorAll<HTMLTableElement>('.prose table')) {
    if (table.closest('.table-scroll')) continue;
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', '文档表格');
    table.before(wrapper);
    wrapper.append(table);
  }
}
