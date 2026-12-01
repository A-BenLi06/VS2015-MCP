const labels: Record<string, string> = {
  powershell: 'PowerShell',
  ps1: 'PowerShell',
  json: 'JSON',
  shell: 'Shell',
  shellscript: 'Shell',
  xml: 'XML',
  csharp: 'C#',
  bat: 'Batch',
};

function bindCopyButton(button: HTMLButtonElement, code: HTMLElement, status: HTMLElement | null) {
  button.hidden = false;
  let timer: number | undefined;
  button.addEventListener('click', async () => {
    window.clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      button.textContent = '已复制';
      button.dataset.copied = 'true';
      if (status) status.textContent = '代码已复制到剪贴板';
    } catch {
      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '已选中';
      if (status) status.textContent = '请使用键盘复制选中的代码';
    }
    timer = window.setTimeout(() => {
      button.textContent = '复制';
      delete button.dataset.copied;
      if (status) status.textContent = '';
    }, 2000);
  });
}

export function enhanceCode() {
  for (const editor of document.querySelectorAll<HTMLElement>('[data-editor]')) {
    const button = editor.querySelector<HTMLButtonElement>('[data-copy-code]');
    const code = editor.querySelector<HTMLElement>('pre code');
    if (!button || !code || button.dataset.bound === 'true') continue;
    button.dataset.bound = 'true';
    const status = editor.querySelector<HTMLElement>('[data-copy-status]');
    bindCopyButton(button, code, status);
  }

  for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre')) {
    if (pre.closest('[data-editor]')) continue;
    const code = pre.querySelector('code');
    if (!code) continue;

    const figure = document.createElement('figure');
    figure.className = 'editor';
    figure.dataset.editor = '';

    const toolbar = document.createElement('figcaption');
    toolbar.className = 'editor-title';

    const tab = document.createElement('span');
    tab.className = 'editor-tab editor-tab-active';

    const label = document.createElement('span');
    const language = pre.dataset.language ?? [...code.classList].find((name) => name.startsWith('language-'))?.slice(9);
    label.textContent = language ? labels[language] || language : '代码';
    tab.append(label);

    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'editor-copy';
    action.textContent = '复制';
    action.dataset.bound = 'true';

    const status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');

    bindCopyButton(action, code, status);
    toolbar.append(tab, action, status);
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
