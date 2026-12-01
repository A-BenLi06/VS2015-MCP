import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

type Props = {
  listId: string;
  total: number;
};

type SearchItem = {
  element: HTMLElement;
  text: string;
};

export default function ToolFilter({ listId, total }: Props) {
  const entries = useRef<SearchItem[]>([]);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(total);

  useEffect(() => {
    const list = document.getElementById(listId);
    if (!list) return;

    const items = Array.from(list.querySelectorAll<HTMLElement>('[data-tool-search]'), (element) => ({
      element,
      text: (element.dataset.toolSearch ?? '').toLowerCase(),
    }));
    entries.current = items;
    setReady(true);
    return () => {
      for (const { element } of items) element.hidden = false;
      entries.current = [];
    };
  }, [listId]);

  function search(event: ChangeEvent<HTMLInputElement>) {
    const terms = event.currentTarget.value.toLowerCase().match(/\S+/gu) ?? [];
    let count = 0;
    for (const { element, text } of entries.current) {
      const match = terms.every((term) => text.includes(term));
      element.hidden = !match;
      if (match) count++;
    }
    setShown(count);
  }

  return (
    <div className="tool-filter" hidden={!ready}>
      <label htmlFor="tool-search">查找工具</label>
      <input id="tool-search" type="search" placeholder="例如 msbuild、截图、ETL"
             autoComplete="off" aria-controls={listId} onChange={search} />
      <p role="status">{shown ? `显示 ${shown} / ${total} 项工具` : '没有找到匹配的工具。'}</p>
    </div>
  );
}
