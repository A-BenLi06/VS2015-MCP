const labels: Record<string, string> = {
  powershell: 'PowerShell', ps1: 'PowerShell', json: 'JSON', shell: 'Shell', xml: 'XML', csharp: 'C#',
};

export function enhanceCode() {
  const isEn = document.documentElement.lang.toLowerCase().startsWith('en');
  const copyLabel = isEn ? 'Copy' : '复制';
  const copiedLabel = isEn ? 'Copied' : '已复制';
  const copiedStatus = isEn ? 'Code copied to clipboard' : '代码已复制到剪贴板';
  const selectedLabel = isEn ? 'Selected' : '已选中';
  const selectedStatus = isEn ? 'Use keyboard shortcut to copy selected code' : '请使用键盘复制选中的代码';
  const defaultLangLabel = isEn ? 'Code' : '代码';
  const tableAriaLabel = isEn ? 'Documentation table' : '文档表格';

  for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;
    const figure = document.createElement('figure');
    figure.className = 'editor';
    const toolbar = document.createElement('figcaption');
    toolbar.className = 'editor-title';
    const label = document.createElement('span');
    const language = pre.dataset.language ?? [...code.classList].find((name) => name.startsWith('language-'))?.slice(9);
    label.textContent = language ? labels[language] || language : defaultLangLabel;
    const action = document.createElement('button');
    action.type = 'button';
    action.textContent = copyLabel;
    const status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    let timer: number | undefined;
    action.addEventListener('click', async () => {
      window.clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent ?? '');
        action.textContent = copiedLabel;
        status.textContent = copiedStatus;
      } catch {
        const selection = window.getSelection();
        if (!selection) return;
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        action.textContent = selectedLabel;
        status.textContent = selectedStatus;
      }
      timer = window.setTimeout(() => {
        action.textContent = copyLabel;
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
    wrapper.setAttribute('aria-label', tableAriaLabel);
    table.before(wrapper);
    wrapper.append(table);
  }
}
